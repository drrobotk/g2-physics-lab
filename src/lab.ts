// Three later pages: the black hole attractor, two black holes merging, and g measured with the phone itself.
import { DIM, dot, HI, line, LOW, math, MID, ring, TAU, type C, type XY } from './draw.ts'
import * as P from './physics.ts'
import type { Screen } from './screens.ts'
import type { Swing } from './swing.ts'
const word = (c: C, s: string, x: number, y: number, size: number, colour = HI, align: CanvasTextAlign = 'center') => { c.font = `700 ${size}px sans-serif`; c.fillStyle = colour; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y) }

const CHARGE: [number, number][] = [[1, 1], [3, 1], [1, 4]], WARM = [0, 1.5, 5], STARTS = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2]
export const attractor: Screen = { id: 'attractor', name: 'ATTRACTOR', settings: [{ name: 'Charges Q, P', values: CHARGE.map(([q, p]) => `${q}, ${p}`), start: 2 }, { name: 'Black hole', values: ['extremal (cold)', 'warm', 'hot'], start: 0 }], make([i, j]) {
  const [Q, B] = CHARGE[i], k = WARM[j], F = 44, REST = 14; let f = 0
  // s runs from far away (0) to the horizon (1): tau/(1 + tau), stretched so a warm horizon also lands on 1.
  const tau = (s: number) => { const z = s / (1 + k); return z >= 1 ? 1e6 : z / (1 - z) }, X = (s: number) => 18 + s * 246, Y = (phi: number) => 68 - phi * 28
  const holes = STARTS.map((a) => P.dilaton(Q, B, k, a)), curves = holes.map((d) => Array.from({ length: 83 }, (_, n): XY => { const s = n / 82; return [X(s), Y(d.phi(Math.min(tau(s), k ? 1 / k : 1e6)))] })), ends = curves.map((c) => c[82][1]), spread = (Math.max(...ends) - Math.min(...ends)) / 28, S = holes.map((d) => d.entropy)
  return { step() { f = (f + 1) % (F + REST) },
    text: () => ({ left: `CHARGES\nQ ${Q}  P ${B}\nAT HORIZON\n${k ? `spread ${spread.toFixed(1)}` : `phi ${P.horizonPhi(Q, B).toFixed(2)}`}`, right: k ? `ENTROPY\n${Math.min(...S).toFixed(0)} to ${Math.max(...S).toFixed(0)}\ndepends on\nthe start` : `ENTROPY\n${S[0].toFixed(1)}\n= 2 pi Q P\nonly charges`, line: 'phi = ln(H2/H1)/2, exact dyonic dilaton hole', note: k ? 'not extremal: phi at the horizon keeps the start' : 'extremal: phi -> ln(P/Q)/2 whatever its start' }),
    draw(c) {
      const n = Math.min(82, Math.round((f / F) * 82)), done = f >= F
      line(c, [[X(1), 6], [X(1), 130]], MID, 3); line(c, [[X(1) + 6, 6], [X(1) + 6, 130]], LOW, 1)
      for (const p of curves) { line(c, p, DIM, 1); if (n > 1) { line(c, p.slice(0, n + 1), done ? MID : LOW, 1.5); line(c, p.slice(Math.max(0, n - 12), n + 1), HI, 2) } dot(c, ...p[n], done ? 2 : 3, HI) }
      if (done) { const g = f - F; if (!k) ring(c, X(1), ends[0], 5 + (g % 5) * 3, [HI, HI, MID, LOW, DIM][g % 5], 2); else for (const y of ends) ring(c, X(1), y, 4, HI, 1.5) }
      math(c, 'φ', 7, 68, 17, '#ccc'); word(c, 'far away', 18, 137, 12, MID, 'left'); word(c, 'horizon', 272, 137, 12, MID, 'right')
    } }
} }

const PAIRS: [number, number, string][] = [[36, 29, '36 + 29 (first heard, 2015)'], [10, 10, '10 + 10'], [30, 10, '30 + 10'], [85, 66, '85 + 66 (GW190521)']]
export const chirp: Screen = { id: 'chirp', name: 'BLACK HOLES MERGE', settings: [{ name: 'Masses, in suns', values: PAIRS.map((p) => p[2]), start: 0 }], make([i]) {
  const [a, b] = PAIRS[i], m = P.merger(a, b), n = m.t.length, F = 80, REST = 10, span = m.t[n - 1] - m.t[0], slow = (F * 0.25) / span; let f = 0
  const cx = 66, cy = 72, sc = 88 / m.sep[0], M = a + b, at = () => Math.min(n - 1, Math.round((f / F) * (n - 1)))
  return { step() { f = (f + 1) % (F + REST) },
    text() { const k = at(), gone = k > m.join, v = Math.min(1, (Math.PI * m.f[k] * M * P.SUN) ** (1 / 3)); return { left: `MASSES\n${a} + ${b}\n${gone ? 'LEFT OVER' : 'suns'}${gone ? `\n${(M - m.lost).toFixed(1)}` : ''}`, right: `PITCH\n${m.f[k].toFixed(0)} Hz\n${gone ? `LOST\n${m.lost.toFixed(1)} suns` : `SPEED\n${v.toFixed(2)} c`}`, line: `f ~ (time left)^(-3/8), chirp mass ${m.mc.toFixed(1)} suns`, note: `inspiral at lowest order, ringdown of spin ${m.spin.toFixed(2)}. ${slow.toFixed(0)}x slow` } },
    draw(c) {
      const k = at(), ph = m.phase[k] / 2, gone = k > m.join
      // Two spiral arms of outgoing waves. They wind tighter as the pitch rises.
      const wind = 0.05 + 0.10 * Math.min(1, m.f[k] / m.ring), r0 = gone ? 26 + (k - m.join) * 0.2 : m.sep[k] * sc * 0.5
      c.save(); c.beginPath(); c.rect(0, 0, 134, 144); c.clip()
      for (const s of [0, Math.PI]) { const p: XY[] = []; for (let r = r0; r < 100; r += 2) { const q = ph + s - (r - r0) * wind; p.push([cx + Math.cos(q) * r, cy - Math.sin(q) * r * 0.98]) } if (p.length > 1) { line(c, p, DIM, 5); line(c, p, MID, 1.5) } }
      if (!gone) { const d = m.sep[k] * sc, x1 = (d * b) / M, x2 = (d * a) / M; for (const [r, ma, s] of [[x1, a, 1], [x2, b, -1]]) { const x = cx + Math.cos(ph) * r * s, y = cy - Math.sin(ph) * r * s, z = Math.max(3, (2 * ma * sc) / M); c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, z, 0, TAU); c.fill(); ring(c, x, y, z, HI, 3) } }
      else { const w = m.h[k] * 0.35, z = Math.max(7, (2 * (M - m.lost) * sc) / M); c.fillStyle = '#000'; c.beginPath(); c.ellipse(cx, cy, z * (1 + w), z * (1 - w), 0, 0, TAU); c.fill(); c.strokeStyle = HI; c.lineWidth = 4; c.stroke() }
      c.restore(); const X = (j: number) => 144 + (j / (n - 1)) * 138, p = m.h.map((h, j): XY => [X(j), 48 - h * 38]); line(c, p.slice(k), DIM, 1); line(c, p.slice(0, k + 1), HI, 2); dot(c, ...p[k], 3.5, HI)
      const g = m.f.map((q, j): XY => [X(j), 136 - (q / m.ring) * 34]); line(c, g.slice(k), DIM, 1); line(c, g.slice(0, k + 1), MID, 2); dot(c, ...g[k], 3, HI); word(c, 'wave', 144, 6, 11, MID, 'left'); word(c, 'pitch', 144, 106, 11, MID, 'left')
    } }
} }

const LENGTHS = Array.from({ length: 131 }, (_, k) => 20 + k)
export const swing: Screen = { id: 'swing', name: 'MEASURE G', measured: true, settings: [{ name: 'Pivot to middle of phone', values: LENGTHS.map((l) => `${l} cm`), start: 30 }], make([i], _s, env) {
  const L = LENGTHS[i] / 100; let f = 0, v: Swing | null = env.swing?.view(L) ?? null
  const state = () => v?.state ?? 'none'
  return { step() { f++; v = env.swing?.view(L) ?? null },
    text() { const s = state(), ok = s === 'done' && !!v; return { left: `LENGTH\n${LENGTHS[i]} cm\n${v?.period ? `ONE SWING\n${v.period.toFixed(3)} s` : 'long press\nto change'}`, right: ok ? `REAL g\n9.81\nOFF BY\n${(100 * (v!.g / 9.81 - 1)).toFixed(1)}%` : s === 'timing' ? `SWINGS\n${v!.swings} of 5\nANGLE\n${v!.angle.toFixed(0)} deg` : 'WAITING\nfor a swing', line: ok ? 'g = 4 pi^2 L / T^2, corrected for swing and phone size' : s === 'none' ? 'no motion readings from this phone yet' : 'T = 2 pi sqrt(L/g)', note: v?.big ? 'swing smaller: under 35 degrees is best' : 'error: 5 mm in length, plus timing scatter' } },
    draw(c) {
      const s = state(), live = s === 'timing' || s === 'done', amp = live ? Math.min(0.6, Math.max(0.18, (v!.angle * Math.PI) / 180)) : 0.3, th = live ? Math.max(-0.7, Math.min(0.7, v!.now)) : s === 'none' || s === 'still' ? amp * Math.sin(f * 0.5) : 0, px = 62, py = 8, R = 92
      line(c, [[px - 24, py], [px + 24, py]], MID, 3); const arc: XY[] = []; for (let q = -amp; q <= amp + 0.001; q += amp / 10) arc.push([px + Math.sin(q) * (R + 24), py + Math.cos(q) * (R + 24)]); line(c, arc, LOW, 1, [2, 4])
      c.save(); c.translate(px, py); c.rotate(-th); line(c, [[0, 0], [0, R - 17]], MID, 1.5); c.beginPath(); c.roundRect(-9, R - 17, 18, 34, 4); c.strokeStyle = HI; c.lineWidth = 2.5; c.stroke(); line(c, [[-3, R - 12], [3, R - 12]], MID, 2); c.restore()
      if (s === 'done') { word(c, v!.g.toFixed(2), 206, 38, 44); word(c, `+/- ${v!.err.toFixed(2)} m/s2`, 206, 72, 16, MID) }
      else if (s === 'timing') { word(c, 'TIMING', 206, 32, 24); for (let q = 0; q < 5; q++) { c.beginPath(); c.roundRect(146 + q * 25, 54, 20, 12, 3); if (q < v!.swings) { c.fillStyle = HI; c.fill() } else { c.strokeStyle = LOW; c.lineWidth = 1.5; c.stroke() } } }
      else { word(c, '1  hang the phone', 136, 20, 14, HI, 'left'); word(c, '2  small swing', 136, 44, 14, HI, 'left'); word(c, '3  wait five swings', 136, 68, 14, HI, 'left') }
      const t = v?.trace ?? []; line(c, [[134, 114], [282, 114]], DIM, 1, [2, 5]); if (t.length > 2) { line(c, t.map((y, q): XY => [134 + (q / (t.length - 1)) * 148, 114 - Math.max(-1, Math.min(1, y)) * 24]), live ? HI : MID, 2); dot(c, 282, 114 - Math.max(-1, Math.min(1, t[t.length - 1])) * 24, 3, HI) }
    } }
} }
