import type { Diagram, Edge } from './data.ts'
import { DIM, dot, H, HI, line, LOW, math, MID, ring, W, type C, type XY } from './draw.ts'
const X0 = 26, Y0 = 13, SX = W - 52, SY = H - 26
/** 26 frames of motion, then the finished diagram stands still for 8 (2 s) before the loop restarts. */
export const LOOP = 34
const px = ([x, y]: XY): XY => [X0 + x * SX, Y0 + y * SY]
const ext = (n: string) => n[0] === 'o'
/** Points along an edge, with the wiggle that marks its type. */
export function path(d: Diagram, e: Edge, wiggle = true): XY[] {
  const [ax, ay] = px(d.nodes[e.a]), [bx, by] = px(d.nodes[e.b]), L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L, N = Math.max(8, Math.round(L * (wiggle ? 1.2 : 0.25))), out: XY[] = []
  const photon = e.f === 'photon' && wiggle, gluon = e.f === 'gluon' && wiggle, turns = Math.max(3, Math.round(L / (gluon ? 9 : 13)))
  for (let i = 0; i <= N; i++) { const s = i / N, bow = (e.bend ?? 0) * SY * 4 * s * (1 - s), a = s * turns * Math.PI * 2, k = Math.min(1, s * 8, (1 - s) * 8), off = photon ? Math.sin(a) * 4 * k : gluon ? (1 - Math.cos(a)) * 4 * k : 0, along = gluon ? Math.sin(a) * 4.5 * k : 0; out.push([ax + (bx - ax) * s + (nx * off) + ((bx - ax) / L) * along, ay + (by - ay) * s + ny * off + ((by - ay) / L) * along + bow]) }
  return out
}
const at = (p: XY[], s: number) => p[Math.max(0, Math.min(p.length - 1, Math.round(s * (p.length - 1))))]
/** frame < 0 draws the still diagram. Only external lines carry a moving mark; internal lines light up as a whole, because they are propagators and not paths. */
export function feynman(c: C, d: Diagram, frame: number) {
  const f = frame < 0 ? -1 : frame % LOOP
  for (const e of d.edges) {
    const inner = !ext(e.a) && !ext(e.b), through = ext(e.a) && ext(e.b), lit = inner && f >= 8 && f <= 15, colour = lit ? HI : MID, p = path(d, e), dash = e.f === 'w' ? [6, 4] : e.f === 'higgs' ? [2, 4] : []
    line(c, p, colour, lit ? 2 : 1.3, dash)
    if (!['photon', 'gluon', 'higgs', 'w'].includes(e.f)) { const q = path(d, e, false), [x, y] = at(q, 0.5), [u, v] = at(q, 0.62), a = Math.atan2(v - y, u - x); c.beginPath(); c.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); c.lineTo(x + Math.cos(a + 2.5) * 5, y + Math.sin(a + 2.5) * 5); c.lineTo(x + Math.cos(a - 2.5) * 5, y + Math.sin(a - 2.5) * 5); c.closePath(); c.fillStyle = colour; c.fill() }
    if (e.label) {
      let [lx, ly] = [0, 0]
      if (e.at) [lx, ly] = px(e.at)
      else if (inner) { const q = path(d, e, false), [x, y] = at(q, 0.5), [u, v] = at(q, 0.6), L = Math.hypot(u - x, v - y) || 1; lx = x + ((v - y) / L) * 16; ly = y - ((u - x) / L) * 16 }
      else { const o = ext(e.a) ? e.a : e.b, [x, y] = px(d.nodes[o]); lx = x < W / 2 ? x - 12 : x + 12; ly = y; if (Math.abs(x - W / 2) < 20) { lx = x + 14; ly = y + 6 } }
      math(c, e.label, Math.max(11, Math.min(W - 13, lx)), ly, 15, lit ? HI : '#ccc')
    }
    if (f >= 0 && !inner) {
      const q = path(d, e, false), forward = d.nodes[e.a][0] <= d.nodes[e.b][0], incoming = Math.min(d.nodes[e.a][0], d.nodes[e.b][0]) === (ext(e.a) ? d.nodes[e.a][0] : d.nodes[e.b][0])
      const s = through ? f / 22 : incoming ? f / 7 : (f - 16) / 7
      for (let g = 3; g >= 0; g--) { const k = s - g * 0.09; if (k < 0 || k > 1 || (s > 1.3)) continue; const [x, y] = at(q, forward ? k : 1 - k); dot(c, x, y, g ? 2 : 3.5, g ? [HI, MID, LOW, DIM][g] : HI) }
    }
  }
  for (const [n, p] of Object.entries(d.nodes)) if (!ext(n)) { const [x, y] = px(p), first = d.edges.some((e) => (e.a === n && ext(e.b) && d.nodes[e.b][0] < p[0]) || (e.b === n && ext(e.a) && d.nodes[e.a][0] < p[0])), k = f - (first ? 7 : 15); dot(c, x, y, 2.5, HI); if (f >= 0 && k >= 0 && k < 4) ring(c, x, y, 4 + k * 4, [HI, MID, LOW, DIM][k], 2) }
}
