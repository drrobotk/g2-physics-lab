// Drawing tools for the one animated tile (288x144) and a small formula typesetter. White on black; shown green.
export const W = 288, H = 144, HI = '#fff', MID = '#999', LOW = '#666', DIM = '#383838', TAU = Math.PI * 2
export type C = CanvasRenderingContext2D
export type XY = [number, number]
export function line(c: C, p: XY[], colour: string, w = 1, dash: number[] = []) { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = colour; c.lineWidth = w; c.setLineDash(dash); c.stroke(); c.setLineDash([]) }
export function dot(c: C, x: number, y: number, r: number, colour: string) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = colour; c.fill() }
export function ring(c: C, x: number, y: number, r: number, colour: string, w = 1, dash: number[] = []) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = colour; c.lineWidth = w; c.setLineDash(dash); c.stroke(); c.setLineDash([]) }
/** A trail in three brightness bands, newest brightest. */
export function trail(c: C, p: XY[], w = 1.5) { const n = p.length; if (n < 2) return; const a = Math.floor(n * 0.5), b = Math.floor(n * 0.85); line(c, p.slice(0, a + 1), DIM, 1); line(c, p.slice(a, b + 1), LOW, 1); line(c, p.slice(b), HI, w) }

type Box = { w: number; up: number; down: number; draw: (x: number, y: number) => void }
const group = (s: string, i: number): [string, number] => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '{') d++; if (s[j] === '}' && !--d) return [s.slice(i + 1, j), j + 1] } throw new Error(`unclosed group in ${s}`) }
/** Understands ^{..} _{..} \frac{..}{..} \bar{..}. Everything else is set as written, Greek included. */
export function layout(c: C, s: string, size: number, colour: string): Box {
  const parts: { b: Box; dx: number; dy: number }[] = []; let x = 0, up = size * 0.72, down = size * 0.22, i = 0, scriptX = -1, scriptEnd = 0
  const put = (b: Box, dy = 0, at = x) => { parts.push({ b, dx: at, dy }); up = Math.max(up, b.up - dy); down = Math.max(down, b.down + dy); return at + b.w }
  while (i < s.length) {
    if (s[i] === '^' || s[i] === '_') { const top = s[i] === '^', [g, j] = group(s, i + 1), b = layout(c, g, Math.max(10, size * 0.66), colour), at = scriptX >= 0 ? scriptX : x; scriptEnd = Math.max(scriptEnd, put(b, top ? -size * 0.4 : size * 0.24, at)); scriptX = scriptX >= 0 ? -1 : at; x = scriptEnd + 1; i = j; if (scriptX < 0) scriptEnd = 0; continue }
    scriptX = -1; scriptEnd = 0
    if (s.startsWith('\\frac', i)) { const [a, j] = group(s, i + 5), [b, k] = group(s, j), A = layout(c, a, size * 0.82, colour), B = layout(c, b, size * 0.82, colour), w = Math.max(A.w, B.w) + 6, mid = -size * 0.28; x = put({ w: w + 4, up: A.up + A.down + 4 - mid, down: B.up + B.down + 4 + mid, draw: (px, py) => { A.draw(px + 2 + (w - A.w) / 2, py + mid - 4 - A.down); B.draw(px + 2 + (w - B.w) / 2, py + mid + 4 + B.up); line(c, [[px + 2, py + mid], [px + 2 + w, py + mid]], colour, Math.max(1, size / 18)) } }); i = k; continue }
    if (s.startsWith('\\bar', i)) { const [a, j] = group(s, i + 4), A = layout(c, a, size, colour); x = put({ ...A, up: A.up + 4, draw: (px, py) => { A.draw(px, py); line(c, [[px, py - A.up * (/^[νgacemnopqrsuvwxyz]$/.test(a) ? 0.86 : 1.12) - 1], [px + A.w, py - A.up * (/^[νgacemnopqrsuvwxyz]$/.test(a) ? 0.86 : 1.12) - 1]], colour, Math.max(1.2, size / 15)) } }); i = j; continue }
    let j = i; while (j < s.length && !'^_\\'.includes(s[j])) j++
    if (j === i) throw new Error(`cannot set ${s.slice(i)}`)
    const t = s.slice(i, j), f = `500 ${size}px "Noto Serif", "Times New Roman", serif`; c.font = f; const w = c.measureText(t).width
    x = put({ w, up: size * 0.72, down: size * 0.22, draw: (px, py) => { c.font = f; c.fillStyle = colour; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, px, py) } }); i = j
  }
  return { w: x, up, down, draw: (px, py) => parts.forEach((p) => p.b.draw(px + p.dx, py + p.dy)) }
}
/** Sets s centred on (x, y), or from x when align is left. Shrinks to fit max. */
export function math(c: C, s: string, x: number, y: number, size: number, colour = HI, align: 'left' | 'center' = 'center', max = 999) { let b = layout(c, s, size, colour); if (b.w > max) b = layout(c, s, (size * max) / b.w - 0.3, colour); b.draw(align === 'left' ? x : x - b.w / 2, y + (b.up - b.down) / 2); return b.w }
/** To 16 levels, as on the glasses. Faint edges go to black. Returns lit pixels. */
export function quantise(c: C, w: number, h: number): number { const d = c.getImageData(0, 0, w, h), p = d.data; let lit = 0; for (let i = 0; i < p.length; i += 4) { let v = Math.round(p[i] / 17); if (v < 2) v = 0; if (v) lit++; p[i] = p[i + 1] = p[i + 2] = v * 17 } c.putImageData(d, 0, 0); return lit }
