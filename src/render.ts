import { BOOT, type View } from './app.ts'
import { H, HI, line, LOW, math, MID, ring, W, type C } from './draw.ts'
export function render(c: C, v: View) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H)
  if (v.boot < BOOT) { const b = v.boot; ;['c = 299 792 458 m/s', 'h = 6.626 070 15 × 10^{−34} J s', 'α = 1/137.035 999', 'G = 6.674 30 × 10^{−11} m^{3}/kg s^{2}'].forEach((t, i) => { if (b > i * 2) math(c, t, 30, 30 + i * 28, 17, b - i * 2 < 3 ? HI : MID, 'left') }); ring(c, 268, 124, 4 + b, b % 2 ? HI : LOW); return }
  v.sim.draw(c)
  if (v.tune) for (const [x, y, sx, sy] of [[1, 1, 1, 1], [W - 1, 1, -1, 1], [1, H - 1, 1, -1], [W - 1, H - 1, -1, -1]]) { line(c, [[x + sx * 12, y], [x, y], [x, y + sy * 12]], HI, 3) }
}
