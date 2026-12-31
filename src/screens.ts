// The fifteen pages. Each makes a simulation from its settings and a seed: step() moves it one frame, text() is native
// glasses text (ASCII), draw() paints the tile. No clock is read here, so a run can be repeated exactly.
import { DECAYS, DIAGRAMS, EQUATIONS } from './data.ts'
import { DIM, dot, H, HI, line, LOW, math, MID, ring, trail, W, type C, type XY } from './draw.ts'
import { feynman, LOOP } from './feynman.ts'
import { attractor, chirp, swing } from './lab.ts'
import * as P from './physics.ts'
import type { SwingMeter } from './swing.ts'
export type Text = { left: string; right: string; line: string; note: string }
export type Sim = { step(): void; text(): Text; draw(c: C): void }
export type Setting = { name: string; values: string[]; start: number }
export type Env = { tilt: number | null; swing?: SwingMeter }
export type Screen = { id: string; name: string; measured?: boolean; settings: Setting[]; make(v: number[], seed: number, env: Env): Sim }
const set = (name: string, values: (string | number)[], start = 0): Setting => ({ name, values: values.map(String), start })
const sig = (x: number) => (x === 0 ? '0' : Math.abs(x) >= 0.01 && Math.abs(x) < 1000 ? String(Number(x.toPrecision(3))) : x.toExponential(1))

const V0 = [0.5, 0.8, 1, 1.2, 1.5, 2, 3], WIDTH = [0.1, 0.2, 0.3, 0.4, 0.6]
const RHO = [10, 20, 24.5, 28, 45, 99.96], TS = [1.5, 2, P.TC, 2.5, 3.5], BETA = [0.3, 0.5, 0.6, 0.8, 0.9], ECC = [0.2, 0.5, 0.7], MARGIN = [0.05, 0.3, 1, 4, 20, 100], VEL = [0.3, 0.5, 0.7, 0.9]
const RAPID = [[1, 0, -1], [1, 0.4, -1], [0.7, -0.2, -1.1]], KINDS: P.Pair[] = ['kink-kink', 'kink-antikink', 'breather']

export const SCREENS: Screen[] = [
  { id: 'feynman', name: 'FEYNMAN', settings: [set('Process', DIAGRAMS.map((d) => d.title))], make([i]) {
    const d = DIAGRAMS[i]; let f = 0
    return { step() { f = (f + 1) % LOOP }, text: () => ({ left: d.left, right: d.right, line: `${d.title}: not a trajectory; virtual = off-shell`, note: `${d.formula}. ${d.note}` }), draw: (c) => feynman(c, d, f) }
  } },
  { id: 'slit', name: 'DOUBLE SLIT', settings: [set('Which-way detector', ['off', 'partial', 'full']), set('Slit spacing', ['3 a', '4 a', '6 a'], 1)], make([w, k], seed) {
    const r = P.rng(seed), V = [1, 0.5, 0][w], D = [3, 4, 6][k], R = 1.25, bins = new Array(96).fill(0), hits: XY[] = []; let hold = 0, tot = 0; const th = bins.map((_, i) => { const y = P.slit(((i + 0.5) / 48 - 1) * R, D, V); tot += y; return y })
    return { step() { if (hits.length >= 2400) { if (++hold > 24) { hits.length = 0; bins.fill(0); hold = 0 } return } const n = Math.min(60, 2 + Math.floor(hits.length / 12)); for (let i = 0; i < n; i++) { const s = P.slitHit(r, D, V, R); bins[Math.min(95, Math.floor((s / R + 1) * 48))]++; hits.push([(s / R + 1) * 144, 3 + r() * 84]) } },
      text: () => ({ left: `HITS\n${hits.length}\nVISIBILITY\n${V}`, right: `SPACING\n${D} x width\nSEED\n${seed}`, line: V === 1 ? 'P = |psi_1 + psi_2|^2, one hit at a time' : V ? `P ~ envelope x (1 + ${V} cos), one hit at a time` : 'P ~ envelope only, one hit at a time', note: V === 1 ? 'far field, exact curve, random dots. Sketch: no scale' : V ? 'detector partly on: path half known, weaker fringes' : 'detector on: path is known, so no fringes' }),
      draw(c) { const n = hits.length; for (let i = 0; i < n; i++) { c.fillStyle = i > n - 60 ? HI : i > n * 0.7 ? MID : LOW; const s = i > n - 20 ? 2 : 1; c.fillRect(hits[i][0], hits[i][1], s, s) } const pk = 42 / (Math.max(...th) * 1.25), sc = n ? tot / n : 0; bins.forEach((b, i) => { const h = Math.min(50, b * sc * pk); if (b) line(c, [[i * 3 + 1.5, 142], [i * 3 + 1.5, 142 - h]], LOW, 1) }); line(c, th.map((y, i) => [i * 3 + 1.5, 142 - y * pk]), HI, 1.5)
        // Apparatus sketch: source, two slits, screen; a ring on each slit when the which-way detector is on (dashed: partial).
        dot(c, 5, 24, 2.5, HI); for (const [a, b] of [[4, 14], [20, 28], [34, 44]]) line(c, [[20, a], [20, b]], '#ccc', 2); line(c, [[38, 4], [38, 44]], MID, 1); for (const y of [17, 31]) { line(c, [[8, 24], [20, y], [37, 24]], LOW, 1); if (w) ring(c, 20, y, 5, HI, 1.5, w === 1 ? [2, 2] : []) } } }
  } },
  { id: 'tunnel', name: 'TUNNELLING', settings: [set('Barrier height', V0.map((v) => `${v} eV`), 3), set('Barrier width', WIDTH.map((v) => `${v} nm`), 2)], make([i, j]) {
    const V = V0[i] / 2, a = Math.round(WIDTH[j] / P.NM * 10) / 10, wide = a * P.NM, T = P.transmission(1, V, a), avg = P.packetT(V, a); let p = P.packet(V, a), hold = 0
    return { step() { if (p.t > 86) { if (++hold > 10) { p = P.packet(V, a); hold = 0 } return } for (let k = 0; k < 14; k++) P.crank(p, 0.1) },
      text: () => ({ left: `E 1 eV\nV0 ${V0[i]} eV\na ${wide.toFixed(2)} nm\n${(p.t * P.FS).toFixed(1)} fs`, right: `EXACT T\n${sig(T)}\nPACKET\n${p.t < 20 ? '--' : sig(P.passed(p))}`, line: `packet should pass ${sig(avg)}, averaged over its k`, note: V0[i] > 1 ? 'electron below the top; decays inside' : V0[i] === 1 ? 'electron exactly at the top' : 'electron above the top, still reflects' }),
      draw(c) { const s = 288 / 110, x0 = 25, X = (i0: number) => (i0 * p.dx - x0) * s, bx = (p.x0 - x0) * s, bw = Math.max(2, (p.x1 - p.x0) * s), bh = 26 + 22 * V0[i]; line(c, [[0, 130], [bx, 130], [bx, 130 - bh], [bx + bw, 130 - bh], [bx + bw, 130], [288, 130]], MID, 1.5); line(c, [[0, 130 - 48], [288, 130 - 48]], DIM, 1, [3, 6]); const rho: XY[] = [], re: XY[] = []; for (let k = 250; k < 1350; k += 3) { const d = p.re[k] ** 2 + p.im[k] ** 2; rho.push([X(k), 129 - Math.min(122, d * 700)]); if (d > 2e-4) re.push([X(k), 82 - p.re[k] * 90]); else if (re.length > 1) { line(c, re, LOW); re.length = 0 } else re.length = 0 } line(c, re, LOW); line(c, rho, HI, 1.5) } }
  } },
  { id: 'pendulum', name: 'DOUBLE PENDULUM', settings: [set('Start angle', ['30 deg', '100 deg', '150 deg'], 1), set('Twin start', ['off', '0.001 rad'], 1)], make([i, j], _s, env) {
    const a0 = ([30, 100, 150][i] * Math.PI) / 180, tr: XY[] = [], tw: XY[] = []; let y = [a0, a0 * 1.1, 0, 0], z = [a0 + 0.001, a0 * 1.1, 0, 0], t = 0, E = P.pendulumE(y), tilted = false
    const ends = (q: number[]): XY[] => { const x = 144 + 34 * Math.sin(q[0]), v = 70 + 34 * Math.cos(q[0]); return [[144, 70], [x, v], [x + 34 * Math.sin(q[1]), v + 34 * Math.cos(q[1])]] }
    return { step() { const g = env.tilt ?? 0; if (g) tilted = true; const f = P.pendulum(g); for (let k = 0; k < 20; k++) { y = P.rk4(f, y, 0.0025); if (j) z = P.rk4(f, z, 0.0025) } t += 0.05; tr.push(ends(y)[2]); tw.push(ends(z)[2]); if (tr.length > 70) tr.shift(); if (tw.length > 40) tw.shift() },
      text: () => ({ left: `TIME\n${t.toFixed(1)} s\n${env.tilt == null ? 'g down' : `tilt ${Math.round((env.tilt * 180) / Math.PI)}`}`, right: `${j ? `TWIN GAP\n${sig(Math.hypot(y[0] - z[0], y[1] - z[1]))} rad\n` : ''}ENERGY\n${tilted ? 'tilt moves g' : `${sig(Math.abs(P.pendulumE(y) - E) / P.G)} mgl`}`, line: 'equal rods and masses, 1 m, 1 kg, no friction', note: tilted ? '5x slow. RK4. Energy changes as g turns' : '5x slow. RK4. Energy line is the drift' }),
      draw(c) { if (j) { line(c, tw, DIM); const q = ends(z); line(c, q, LOW, 1); dot(c, ...q[2], 3, LOW) } trail(c, tr); const q = ends(y); line(c, q, MID, 2); dot(c, 144, 70, 2, MID); dot(c, ...q[1], 4, HI); dot(c, ...q[2], 5, HI) } }
  } },
  { id: 'lorenz', name: 'LORENZ', settings: [set('rho', RHO, 3)], make([i]) {
    const rho = RHO[i], f = P.lorenz(rho), pts: number[][] = []; let y = [1, 1, rho * 0.8], th = 0; for (let k = 0; k < 2000; k++) y = P.rk4(f, y, 0.005)
    const word = rho < 24.06 ? 'SETTLES\nto a point' : rho < 24.74 ? 'BOTH\nchaos and\npoints' : rho > 99 ? 'PERIODIC\nwindow' : 'CHAOS'
    return { step() { for (let k = 0; k < 14; k++) { y = P.rk4(f, y, 0.005); pts.push(y) } while (pts.length > 1300) pts.shift(); th += 0.025 },
      text: () => ({ left: `rho ${rho}\nsigma 10\nbeta 8/3`, right: rho === 28 ? 'CHAOS\nLYAPUNOV\n0.906' : word, line: "x'=10(y-x) y'=x(rho-z)-y z'=xy-8z/3", note: 'RK4, dt 0.005. Three modes, not a forecast' }),
      draw(c) { const s = 132 / (rho * 1.85), cs = Math.cos(th), sn = Math.sin(th), q = (v: number[]): XY => [144 + (v[0] * cs - v[1] * sn) * s * 1.35, 141 - v[2] * s]; trail(c, pts.map(q)); if (pts.length) dot(c, ...q(y), 3.5, HI) } }
  } },
  { id: 'decay', name: 'DECAYS', settings: [set('Particle', DECAYS.map((d) => d.name))], make([i], seed) {
    const d = DECAYS[i], sum = d.modes.reduce((s, m) => s + m[1], 0), r = P.rng(seed), n = d.modes.map(() => 0); let N = 0
    return { step() { const k = N >= 50000 ? 0 : Math.max(5, Math.floor(N / 10)); for (let j = 0; j < k; j++) { let u = r() * sum, m = 0; while ((u -= d.modes[m][1]) > 0 && m < n.length - 1) m++; n[m]++ } N += k },
      text: () => ({ left: `${d.name}\n${d.mass}\n${d.life[0] === 'G' ? 'WIDTH' : 'MEAN LIFE'}\n${d.life.replace(/^G /, '')}${d.life[0] === 'G' ? ' GeV' : ''}`, right: `DECAYS\n${N}\nSEED\n${seed}`, line: 'bar: random decays. Tick: branching fraction', note: d.note.replace('. G in GeV', '') }),
      draw(c) { const h = H / d.modes.length, k = Math.min(20, h); d.modes.forEach(([l, b], m) => { const y = H / 2 + (m - (d.modes.length - 1) / 2) * k, X = (v: number) => 104 + v * 1.12; math(c, l, 4, y, 15, HI, 'left', 96); const v = N ? (100 * n[m]) / N : 0; line(c, [[X(0), y], [X(Math.max(0.5, v)), y]], MID, 3); line(c, [[X(b), y - 6], [X(b), y + 6]], HI, 2); c.font = '700 12px sans-serif'; c.fillStyle = '#ccc'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(b > 99.9 ? b.toFixed(2) : b < 1 ? b.toPrecision(2) : b.toFixed(1), W - 8, b > 85 ? y - (d.modes.length > 1 ? 12 : 0) : y) }) } }
  } },
  { id: 'ising', name: 'ISING', settings: [set('kT/J', ['1.5', '2.0', 'critical', '2.5', '3.5'], 2)], make([i], seed) {
    const r = P.rng(seed), T = TS[i], cold = i < 2, l = P.lattice(36, 18, r, cold); let n = 0; const hist: number[] = []
    return { step() { const k = n < 40 ? 1 : 3; for (let j = 0; j < k; j++) P.sweep(l, T, r); n += k; hist.push(Math.abs(P.magnet(l))) ; if (hist.length > 40) hist.shift() },
      text: () => ({ left: `kT/J\n${T.toFixed(3)}\nSWEEPS\n${n}`, right: `|m| NOW\n${Math.abs(P.magnet(l)).toFixed(2)}\nINFINITE\n${P.yang(T).toFixed(2)}`, line: 'lines are domain walls. sinh(2J/kTc) = 1', note: `36x18, ${cold ? 'ordered' : 'random'} start; Metropolis sampling, not real time` }),
      draw(c) { const { w, h, s } = l; for (const want of [0, 1]) { c.beginPath(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = s[y * w + x]; if (x + 1 < w && v !== s[y * w + x + 1] && (x + y) % 2 === want) { c.moveTo(x * 8 + 8, y * 8); c.lineTo(x * 8 + 8, y * 8 + 8) } if (y + 1 < h && v !== s[(y + 1) * w + x] && (x + y) % 2 === want) { c.moveTo(x * 8, y * 8 + 8); c.lineTo(x * 8 + 8, y * 8 + 8) } } c.strokeStyle = T > 2.4 || (!cold && n < 30) ? '#555' : MID; c.lineWidth = 1; c.stroke() } c.fillStyle = DIM; if (T < 2.4) for (let y = 0; y < h; y += 2) for (let x = y % 4 ? 2 : 0; x < w; x += 4) if (s[y * w + x] > 0) c.fillRect(x * 8 + 3, y * 8 + 3, 2, 2)
        // |m| over the last 40 frames, from 0 (bottom) to 1 (top). Walls across the periodic edge are not drawn.
        c.fillStyle = '#000'; c.fillRect(178, 112, 110, 32); line(c, [[178, 144], [178, 112], [288, 112]], LOW); math(c, '|m|', 194, 128, 13, '#ccc'); line(c, hist.map((m, k) => [208 + k * 1.9, 141 - m * 26]), HI, 1.5) } }
  } },
  { id: 'ybe', name: 'YANG-BAXTER', settings: [set('Rapidities', RAPID.map((r) => r.join(', '))), set('R-matrix', ['integrable', 'broken'])], make([i, j]) {
    const u = RAPID[i], eps = j ? 0.3 : 0, res = P.ybe(u[0], u[1], u[2], eps), good = res < 1e-12; let f = 0; const F = 30
    return { step() { f = (f + 1) % F }, text: () => ({ left: `theta\n${u.map((x) => x.toFixed(1)).join('\n')}`, right: `LHS - RHS\n${res < 1e-15 ? '< 1e-15' : res.toExponential(1)}\n${good ? 'EQUAL' : 'NOT EQUAL'}`, line: `R12 R13 R23 ${good ? '=' : '!='} R23 R13 R12${good ? ',  R(u) = u + P' : ''}`, note: good ? 'integrable 1+1D, not generic 3+1D; momenta set conserved' : 'R(u) = u + P + 0.3 sz sz: order now matters' }),
      draw(c) { const t = f < 26 ? -1.1 + (f / 25) * 2.2 : 1.1; for (const side of [-1, 1]) { const cx = 144 + side * 78, off = [0, 0, 0].map((_, k) => (k === 1 ? -side * 17 - u[1] * 0 : 0)), X = (k: number, s: number) => cx + u[k] * 43 * s + off[k], Y = (s: number) => 72 - s * 58; for (let k = 0; k < 3; k++) { line(c, [[X(k, -1.1), Y(-1.1)], [X(k, 1.1), Y(1.1)]], MID, 1.3); math(c, String(k + 1), X(k, -1.1) + (k === 0 ? -8 : k === 2 ? 8 : 9), 137, 13, '#ccc') } for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) { const s = (off[b] - off[a]) / ((u[a] - u[b]) * 43); if (Math.abs(s) > 1.05) continue; const age = (t - s) / 0.088; dot(c, X(a, s), Y(s), 2, MID); if (age >= 0 && age < 4) ring(c, X(a, s), Y(s), 4 + age * 3, [HI, MID, LOW, DIM][Math.floor(age)], 2) } for (let k = 0; k < 3; k++) for (let g = 3; g >= 0; g--) { const s = t - g * 0.07; if (s > -1.1) dot(c, X(k, s), Y(s), g ? 2 : 3.5, [HI, MID, LOW, DIM][g]) } } math(c, good ? '=' : '≠', 144, 72, 24) } }
  } },
  { id: 'soliton', name: 'SOLITONS', settings: [set('Pair', KINDS), set('Speed v (breather: omega)', VEL, 1)], make([i, j]) {
    const k = KINDS[i], v = VEL[j], br = k === 'breather', T0 = br ? 0 : -Math.min(26, 13 / v), dt = br ? 0.5 : -T0 / 26; let t = T0; const end = br ? (2 * Math.PI) / v * 4 : -T0
    return { step() { t += dt; if (t > end) t = T0 }, text: () => ({ left: `${k.toUpperCase().replace('-', '\n')}\n${br ? 'omega' : 'v'} ${v}\nt ${t.toFixed(1)}`, right: `ENERGY\n${P.sineE(k, v).toFixed(2)}\n${br ? 'BOUND\nbelow 16' : `EACH AHEAD\n${P.shift(v).toFixed(2)}`}`, line: 'phi_tt - phi_xx + sin phi = 0, exact', note: br ? 'one bound state of kink and antikink' : 'same speeds after, only a shift: no new particles' }),
      draw(c) { const X = (x: number) => 144 + x * 9, phi: XY[] = [], en: XY[] = []; for (let x = -16; x <= 16; x += 0.2) { phi.push([X(x), 38 - P.sine(k, x, t, v) * 5.2]); en.push([X(x), 138 - Math.min(64, P.sineDensity(k, x, t, v) * 5)]) } for (const n of [-1, 0, 1]) line(c, [[0, 38 - n * 2 * Math.PI * 5.2], [288, 38 - n * 2 * Math.PI * 5.2]], DIM, 1, [2, 7]); line(c, phi, MID, 1.5); line(c, en, HI, 2); math(c, 'φ', 8, 20, 15, '#ccc'); math(c, 'E', 8, 122, 14, '#ccc'); if (!br) { const a = v * t + (Math.sign(t) * P.shift(v)) / 2; for (const s of [-1, 1]) if (Math.abs(a) < 16) line(c, [[X(s * v * t), 134], [X(s * v * t), 142]], LOW, 2) } } }
  } },
  { id: 'orbit', name: 'BLACK HOLE ORBIT', settings: [set('Margin above plunge', MARGIN.map((m) => `${m} M`), 1), set('Eccentricity', ECC, 1)], make([i, j]) {
    const e = ECC[j], p = 6 + 2 * e + MARGIN[i], o = P.orbit(p, e), adv = P.advance(p, e), dT = adv.period / 36, tr: XY[] = [], sc = 66 / (p / (1 - e)), deg = (adv.angle * 180) / Math.PI
    return { step() { const T = o.t + dT; let k = 0; while (o.t < T && k++ < 20000) { P.glide(o, 0.02); if (k % 3 === 0) tr.push([144 + (Math.cos(o.phi) * sc) / o.u, 72 - (Math.sin(o.phi) * sc) / o.u]) } while (tr.length > 900) tr.shift() },
      text: () => ({ left: `p ${p.toFixed(2)} M\ne ${e}\nr ${(1 / o.u).toFixed(1)} M`, right: `ADVANCE\n${deg.toFixed(deg < 10 ? 1 : 0)} deg\nper orbit`, line: `weak field 6 pi/p would give ${((6 * 180) / p).toFixed(deg < 10 ? 1 : 0)} deg`, note: 'exact geodesic, to scale. Mercury: 43 arcsec/century' }),
      draw(c) { ring(c, 144, 72, 6 * sc, LOW, 1, [2, 4]); ring(c, 144, 72, Math.max(1.5, 2 * sc), HI, 2); trail(c, tr); if (tr.length) dot(c, 144 + (Math.cos(o.phi) * sc) / o.u, 72 - (Math.sin(o.phi) * sc) / o.u, 3.5, HI); if (6 * sc > 9) math(c, 'ISCO', Math.min(262, 150 + 6 * sc + 14), 132, 11, MID) } }
  } },
  attractor,
  chirp,
  { id: 'spacetime', name: 'TWIN PARADOX', settings: [set('Ship speed', BETA.map((b) => `${b} c`), 3)], make([i]) {
    const b = BETA[i], D = 4, T = (2 * D) / b; let f = 0; const F = 60
    return { step() { f = (f + 1) % (F + 12) }, text() { const w = P.twin(Math.min(1, f / F), D, b); return { left: `v ${b} c\ngamma\n${P.gamma(b).toFixed(3)}\n4 ly out`, right: `EARTH\n${w.t.toFixed(1)} yr\nSHIP\n${w.tau.toFixed(1)} yr`, line: `Earth clock now, in ship frame: ${w.now.toFixed(1)} yr`, note: 'ct up, x across, same scale. No GR needed' } },
      draw(c) { const s = 132 / T, X = (x: number) => 144 + (x - D / 2) * s, Y = (t: number) => 138 - t * s, w = P.twin(Math.min(1, f / F), D, b); line(c, [[X(0), Y(0)], [X(0) + 132, Y(0) - 132]], DIM, 1, [3, 5]); line(c, [[X(0), Y(0)], [X(0), Y(T)]], MID, 1.5); line(c, [[X(0), Y(0)], [X(D), Y(T / 2)], [X(0), Y(T)]], MID, 1.5); for (let k = 1; k < T; k++) line(c, [[X(0) - 4, Y(k)], [X(0), Y(k)]], LOW); const tau = T / P.gamma(b); for (let k = 1; k < tau; k++) { const q = P.twin(k / tau, D, b); line(c, [[X(q.x), Y(q.t)], [X(q.x) + 5, Y(q.t)]], '#ccc', 1.5) } line(c, [[X(0), Y(w.now)], [X(w.x), Y(w.t)]], HI, 1.5); dot(c, X(w.x), Y(w.t), 4, HI); dot(c, X(0), Y(w.t), 3, MID); ring(c, X(0), Y(w.now), 5, HI, 1.5); math(c, 'ct', X(0) - 14, 10, 14, '#ccc'); math(c, 'x', Math.min(280, X(D) + 14), 136, 14, '#ccc') } }
  } },
  swing,
  { id: 'equation', name: 'EQUATION', settings: [set('Equation', EQUATIONS.map((e) => e.name))], make([i]) {
    const e = EQUATIONS[i]; let f = 0
    return { step() { if (f < 6) f++ }, text: () => ({ left: `No. ${i + 1}\nof ${EQUATIONS.length}`, right: '', line: e.name, note: e.note }), draw(c) { const w = math(c, e.eq, 144, 70, 34, f < 2 ? LOW : f < 4 ? MID : HI, 'center', 272); const h = (w / 2) * Math.min(1, f / 5); line(c, [[144 - h, 122], [144 + h, 122]], LOW) } }
  } },
]
