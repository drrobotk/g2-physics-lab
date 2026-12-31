// Physics kernels. Pure functions of state, no drawing and no clock, so tests can check them against exact results.
export type Rng = () => number
/** mulberry32: small seeded generator, so every run on screen can be repeated. */
export function rng(seed: number): Rng { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export function rk4(f: (y: number[]) => number[], y: number[], h: number): number[] {
  const at = (k: number[], s: number) => y.map((v, i) => v + k[i] * s), a = f(y), b = f(at(a, h / 2)), c = f(at(b, h / 2)), d = f(at(c, h))
  return y.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]))
}

// ---- Double slit, Fraunhofer. s = sin(theta) in units of lambda/a, so the envelope's first zeros are at +-1.
export const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x)
/** Relative intensity, 1 at the centre for full visibility. V is the fringe visibility left by the which-way detector. */
export const slit = (s: number, dOverA: number, V: number) => (sinc(Math.PI * s) ** 2 * (1 + V * Math.cos(2 * Math.PI * dOverA * s))) / 2
export function slitHit(r: Rng, dOverA: number, V: number, range: number): number { for (;;) { const s = (2 * r() - 1) * range; if (r() < slit(s, dOverA, V)) return s } }

// ---- Tunnelling. hbar = m = 1 and k0 = 1. For a 1 eV electron one length unit is 0.19519 nm and one time unit 0.32911 fs.
export const NM = 0.195191, FS = 0.329106
/** Exact plane-wave transmission through a rectangular barrier, below, at and above the top. */
export function transmission(k: number, V: number, a: number): number {
  const E = (k * k) / 2, d = E - V
  if (V === 0) return 1
  if (Math.abs(d) < 1e-9) return 1 / (1 + (k * k * a * a) / 4)
  const q = Math.sqrt(2 * Math.abs(d)), s = d > 0 ? Math.sin(q * a) : Math.sinh(q * a)
  return 1 / (1 + (V * V * s * s) / (4 * E * Math.abs(d)))
}
export type Packet = { n: number; dx: number; re: Float64Array; im: Float64Array; V: Float64Array; t: number; x0: number; x1: number; sigma: number }
export function packet(V0: number, a: number, sigma = 9, n = 1600, dx = 0.1): Packet {
  const re = new Float64Array(n), im = new Float64Array(n), V = new Float64Array(n), mid = Math.round(n / 2), w = Math.round(a / dx), start = mid * dx - 38
  for (let i = 0; i < n; i++) { const x = i * dx, g = Math.exp(-((x - start) ** 2) / (4 * sigma * sigma)); re[i] = g * Math.cos(x - start); im[i] = g * Math.sin(x - start); if (i >= mid && i < mid + w) V[i] = V0 }
  const p = { n, dx, re, im, V, t: 0, x0: mid * dx, x1: (mid + w) * dx, sigma }, s = 1 / Math.sqrt(norm(p)); for (let i = 0; i < n; i++) { re[i] *= s; im[i] *= s }
  return p
}
export const norm = (p: Packet, from = 0, to = p.n) => { let s = 0; for (let i = from; i < to; i++) s += p.re[i] ** 2 + p.im[i] ** 2; return s * p.dx }
export const passed = (p: Packet) => norm(p, Math.round(p.x1 / p.dx))
/** One Crank-Nicolson step: (1 + iHdt/2) new = (1 - iHdt/2) old. Unitary, so the norm must stay at 1. */
export function crank(p: Packet, dt: number) {
  const { n, dx, re, im, V } = p, o = dt / (4 * dx * dx), cr = new Float64Array(n), ci = new Float64Array(n), dr = new Float64Array(n), di = new Float64Array(n) // off-diagonal of iHdt/2 is -i o
  for (let i = 0; i < n; i++) {
    const h = (dt / 2) * (1 / (dx * dx) + V[i]), lr = i ? re[i - 1] : 0, li = i ? im[i - 1] : 0, rr = i < n - 1 ? re[i + 1] : 0, ri = i < n - 1 ? im[i + 1] : 0
    const br = re[i] + h * im[i] - o * (li + ri), bi = im[i] - h * re[i] + o * (lr + rr) // right-hand side
    // Thomas algorithm with diagonal 1 + ih and off-diagonal -io
    let mr = 1, mi = h, xr = br, xi = bi
    if (i) { mr -= o * ci[i - 1]; mi += o * cr[i - 1]; xr -= o * di[i - 1]; xi += o * dr[i - 1] }
    const q = mr * mr + mi * mi; cr[i] = (-o * mi) / q; ci[i] = (-o * mr) / q; dr[i] = (xr * mr + xi * mi) / q; di[i] = (xi * mr - xr * mi) / q
  }
  re[n - 1] = dr[n - 1]; im[n - 1] = di[n - 1]
  for (let i = n - 2; i >= 0; i--) { re[i] = dr[i] - (cr[i] * re[i + 1] - ci[i] * im[i + 1]); im[i] = di[i] - (cr[i] * im[i + 1] + ci[i] * re[i + 1]) }
  p.t += dt
}
/** Transmission averaged over the packet's own momentum spread: what the packet should show. */
export function packetT(V: number, a: number, sigma = 9) { let s = 0, w = 0; for (let k = 0.5; k <= 1.5; k += 0.001) { const g = Math.exp(-2 * sigma * sigma * (k - 1) ** 2); s += g * transmission(k, V, a); w += g } return s / w }

// ---- Double pendulum, unit masses and rods. y = [a1, a2, w1, w2]; angles from the direction of gravity at tilt 0.
export const G = 9.81
export const pendulum = (tilt: number, g = G) => ([a, b, w, u]: number[]) => {
  const A = a - tilt, B = b - tilt, d = a - b, den = 3 - Math.cos(2 * d)
  return [w, u, (-3 * g * Math.sin(A) - g * Math.sin(A - 2 * B) - 2 * Math.sin(d) * (u * u + w * w * Math.cos(d))) / den, (2 * Math.sin(d) * (2 * w * w + 2 * g * Math.cos(A) + u * u * Math.cos(d))) / den]
}
export const pendulumE = ([a, b, w, u]: number[], tilt = 0, g = G) => w * w + (u * u) / 2 + w * u * Math.cos(a - b) - 2 * g * Math.cos(a - tilt) - g * Math.cos(b - tilt)

// ---- Lorenz 1963
export const lorenz = (rho: number, sigma = 10, beta = 8 / 3) => ([x, y, z]: number[]) => [sigma * (y - x), x * (rho - z) - y, x * y - beta * z]
/** Largest Lyapunov exponent from the growth of a small separation. */
export function lyapunov(rho: number, steps = 40000, h = 0.005) { const f = lorenz(rho), e = 1e-8; let a = [1, 1, 20]; for (let i = 0; i < 4000; i++) a = rk4(f, a, h); let b = [a[0] + e, a[1], a[2]], s = 0; for (let i = 0; i < steps; i++) { a = rk4(f, a, h); b = rk4(f, b, h); const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); s += Math.log(d / e); b = a.map((v, j) => v + ((b[j] - v) * e) / d) } return s / (steps * h) }

// ---- Ising, square lattice with periodic edges. T is kB T / J.
export const TC = 2 / Math.log(1 + Math.SQRT2)
export const yang = (T: number) => (T >= TC ? 0 : (1 - Math.sinh(2 / T) ** -4) ** 0.125)
export type Lattice = { w: number; h: number; s: Int8Array }
export function lattice(w: number, h: number, r: Rng, cold = false): Lattice { return { w, h, s: Int8Array.from({ length: w * h }, () => (cold || r() < 0.5 ? 1 : -1)) } }
export function sweep(l: Lattice, T: number, r: Rng) {
  const { w, h, s } = l, p4 = Math.exp(-4 / T), p8 = Math.exp(-8 / T)
  for (let k = 0; k < w * h; k++) { const i = Math.floor(r() * w * h), x = i % w, y = (i / w) | 0, n = s[i] * (s[y * w + ((x + 1) % w)] + s[y * w + ((x + w - 1) % w)] + s[((y + 1) % h) * w + x] + s[((y + h - 1) % h) * w + x]); if (n <= 0 || r() < (n === 2 ? p4 : p8)) s[i] = -s[i] }
}
export const magnet = (l: Lattice) => { let m = 0; for (const v of l.s) m += v; return m / l.s.length }
export function energy(l: Lattice) { const { w, h, s } = l; let e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) e -= s[y * w + x] * (s[y * w + ((x + 1) % w)] + s[((y + 1) % h) * w + x]); return e / (w * h) }

// ---- Yang-Baxter. Rational R-matrix R(u) = u + P on C2 x C2 (the XXX chain). eps adds a term that breaks integrability.
type M = Float64Array
const mul = (a: M, b: M) => { const o = new Float64Array(64); for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { const v = a[i * 8 + k]; if (v) for (let j = 0; j < 8; j++) o[i * 8 + j] += v * b[k * 8 + j] } return o }
export function R(u: number, i: number, j: number, eps = 0): M {
  const o = new Float64Array(64), bit = (n: number, k: number) => (n >> k) & 1
  for (let n = 0; n < 8; n++) { o[n * 8 + n] += u + eps * (bit(n, i) === bit(n, j) ? 1 : -1); const m = bit(n, i) === bit(n, j) ? n : n ^ (1 << i) ^ (1 << j); o[m * 8 + n] += 1 }
  return o
}
/** Largest entry of R12 R13 R23 - R23 R13 R12, relative to the largest entry of either side. */
export function ybe(u1: number, u2: number, u3: number, eps = 0) { const a = R(u1 - u2, 0, 1, eps), b = R(u1 - u3, 0, 2, eps), c = R(u2 - u3, 1, 2, eps), L = mul(mul(a, b), c), Q = mul(mul(c, b), a); let d = 0, s = 0; for (let i = 0; i < 64; i++) { d = Math.max(d, Math.abs(L[i] - Q[i])); s = Math.max(s, Math.abs(L[i])) } return d / s }

// ---- Sine-Gordon, phi_tt - phi_xx + sin phi = 0. Exact two-soliton solutions in the centre frame.
export type Pair = 'kink-kink' | 'kink-antikink' | 'breather'
/** v is the speed of each soliton. For the breather it is the internal frequency omega < 1. */
export function sine(kind: Pair, x: number, t: number, v: number): number {
  const g = 1 / Math.sqrt(1 - v * v)
  if (kind === 'kink-kink') return 4 * Math.atan((v * Math.sinh(g * x)) / Math.cosh(g * v * t))
  if (kind === 'kink-antikink') return 4 * Math.atan(Math.sinh(g * v * t) / (v * Math.cosh(g * x)))
  const e = Math.sqrt(1 - v * v); return 4 * Math.atan(((e / v) * Math.sin(v * t)) / Math.cosh(e * x))
}
export function sineDensity(kind: Pair, x: number, t: number, v: number) { const h = 1e-4, a = (sine(kind, x, t + h, v) - sine(kind, x, t - h, v)) / (2 * h), b = (sine(kind, x + h, t, v) - sine(kind, x - h, t, v)) / (2 * h); return (a * a + b * b) / 2 + 1 - Math.cos(sine(kind, x, t, v)) }
/** How far each soliton ends up ahead of a free one: 2 ln(1/v)/gamma. */
export const shift = (v: number) => 2 * Math.log(1 / v) * Math.sqrt(1 - v * v)
export const sineE = (kind: Pair, v: number) => (kind === 'breather' ? 16 * Math.sqrt(1 - v * v) : 16 / Math.sqrt(1 - v * v))

// ---- Schwarzschild timelike geodesics, G = c = M = 1. p is the semi-latus rectum, e the eccentricity. Stable when p > 6 + 2e.
export type Orbit = { p: number; e: number; L: number; E: number; u: number; du: number; phi: number; t: number }
export const orbit = (p: number, e: number): Orbit => ({ p, e, L: p / Math.sqrt(p - 3 - e * e), E: Math.sqrt(((p - 2) ** 2 - 4 * e * e) / (p * (p - 3 - e * e))), u: (1 + e) / p, du: 0, phi: 0, t: 0 })
export function glide(o: Orbit, h: number) { const y = rk4(([u, w]) => [w, 1 / (o.L * o.L) - u + 3 * u * u, o.E / ((1 - 2 * u) * o.L * u * u)], [o.u, o.du, o.t], h); [o.u, o.du, o.t] = y; o.phi += h }
/** Radial energy equation, zero on an exact geodesic. */
export const residual = (o: Orbit) => (o.L * o.du) ** 2 + (1 - 2 * o.u) * (1 + (o.L * o.u) ** 2) - o.E ** 2
/** Perihelion advance per orbit beyond 2 pi, and the coordinate time it takes. */
export function advance(p: number, e: number) { const o = orbit(p, e), h = 0.002; let last = o.du; for (;;) { glide(o, h); if (last > 0 && o.du <= 0) break; last = o.du; if (o.phi > 200) return { angle: Infinity, period: Infinity } } const f = last / (last - o.du); return { angle: o.phi - h + f * h - 2 * Math.PI, period: o.t } }

// ---- Special relativity, c = 1
export const gamma = (b: number) => 1 / Math.sqrt(1 - b * b)
export const boost = (t: number, x: number, b: number): [number, number] => [gamma(b) * (t - b * x), gamma(b) * (x - b * t)]
/** Out-and-back trip to a star at distance d. f runs 0 to 1. `now` is the Earth time simultaneous with the ship in the ship's frame. */
export function twin(f: number, d: number, b: number) { const T = (2 * d) / b, t = f * T, out = f < 0.5, x = out ? b * t : 2 * d - b * t; return { T, t, x, tau: t / gamma(b), now: out ? t - b * x : t + b * x, out } }

// ---- Charged dilaton black hole with electric charge Q and magnetic charge P (a = 1, G = 1). tau = 1/r. k = 0 is extremal, k > 0 warm.
// Exact: phi = ln(H2/H1)/2 and e^{2U} = f/(H1 H2), with H1, H2 linear in tau and f = 1 - k tau.
export const harmonic = (charge: number, a: number, k: number) => { if (!k) return (tau: number) => a + charge * tau; const s = (2 * charge) / (a * k), b = (Math.sqrt(1 + s * s) - 1) / 2; return (tau: number) => a * (1 + b * k * tau) }
export function dilaton(Q: number, P: number, k: number, far: number) { const h1 = harmonic(Math.SQRT2 * Q, Math.exp(-far), k), h2 = harmonic(Math.SQRT2 * P, Math.exp(far), k); return { phi: (tau: number) => Math.log(h2(tau) / h1(tau)) / 2, warp: (tau: number) => 1 / (h1(tau) * h2(tau)), entropy: k ? (Math.PI * h1(1 / k) * h2(1 / k)) * k * k : 2 * Math.PI * Q * P } }
export const horizonPhi = (Q: number, P: number) => Math.log(P / Q) / 2

// ---- Two black holes merging. Inspiral at lowest order, then a join to the ringing of the final Kerr hole. No spin before.
export const SUN = 4.925490947e-6 // seconds
export type Merger = { m1: number; m2: number; mc: number; lost: number; spin: number; ring: number; damp: number; t: number[]; f: number[]; h: number[]; phase: number[]; sep: number[]; join: number }
export function merger(m1: number, m2: number, cycles = 9, n = 1400): Merger {
  const M = m1 + m2, eta = (m1 * m2) / (M * M), mc = M * eta ** 0.6, lost = M * (0.0559745 * eta + 0.580951 * eta ** 2 - 0.960726 * eta ** 3 + 3.35241 * eta ** 4), spin = 2 * Math.sqrt(3) * eta - 3.871 * eta ** 2 + 4.028 * eta ** 3
  const ring = (1.5251 - 1.1568 * (1 - spin) ** 0.1292) / (2 * Math.PI * (M - lost) * SUN), damp = (0.7 + 1.4187 * (1 - spin) ** -0.499) / (Math.PI * ring), c = mc * SUN
  const left = (f: number) => (5 / 256) * c * (Math.PI * c * f) ** (-8 / 3), pitch = (s: number) => ((5 / (256 * s)) ** 0.375 * c ** -0.625) / Math.PI
  const fj = 0.7 * ring, s0 = left(fj), T = (ring - fj) / ((0.375 * fj) / s0)
  // Phase left before the join is (8/5) of f x time left, so the start follows from the number of cycles wanted.
  let a = s0, b = s0 * 1e4; const wound = (s: number) => 1.6 * (pitch(s) * s - fj * s0); for (let i = 0; i < 80; i++) { const m = Math.sqrt(a * b); if (wound(m) < cycles) a = m; else b = m }
  const t0 = s0 - a, t1 = damp * 6, t: number[] = [], f: number[] = [], h: number[] = [], phase: number[] = [], sep: number[] = []; let ph = 0, join = 0
  for (let i = 0; i < n; i++) { const x = t0 + ((t1 - t0) * i) / (n - 1), q = x < 0 ? pitch(s0 - x) : ring - (ring - fj) * Math.exp(-x / T); if (i) ph += Math.PI * (q + f[i - 1]) * ((t1 - t0) / (n - 1)); if (x < 0) join = i; t.push(x); f.push(q); phase.push(ph); h.push((x < 0 ? (q / fj) ** (2 / 3) : 1 / Math.cosh(x / damp)) * Math.cos(ph)); sep.push(x < 0 ? (Math.PI * q * M * SUN) ** (-2 / 3) : 0) }
  return { m1, m2, mc, lost, spin, ring, damp, t, f, h, phase, sep, join }
}
