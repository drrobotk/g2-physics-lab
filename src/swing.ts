// Measures g with the phone hung as a pendulum, from its rotation sensor. No clock here: every sample brings its own time.
export type Swing = { state: 'none' | 'still' | 'timing' | 'done'; g: number; err: number; period: number; swings: number; angle: number; big: boolean; trace: number[]; now: number }
/** Radius of gyration squared of a 16 cm phone about its middle, m^2: it makes the pendulum behave slightly longer. */
const K2 = 0.16 ** 2 / 12, WINDOW = 24_000
export function createSwing() {
  let pts: { t: number; r: number[] }[] = [], ever = false
  return {
    /** t in ms, rotation rates in degrees a second. */
    add(t: number, a: number | null, b: number | null, c: number | null) { if (a == null || b == null || c == null || ![t, a, b, c].every(Number.isFinite)) return; ever = true; if (pts.length && t <= pts[pts.length - 1].t) return; if (pts.length && t - pts[pts.length - 1].t > 1000) pts = []; pts.push({ t, r: [a, b, c] }); while (t - pts[0].t > WINDOW) pts.shift() },
    clear() { pts = [] },
    view(length: number): Swing {
      const out: Swing = { state: ever ? 'still' : 'none', g: 0, err: 0, period: 0, swings: 0, angle: 0, big: false, trace: [], now: 0 }; if (pts.length < 30) return out
      const recent = pts.filter((p) => pts[pts.length - 1].t - p.t < 4000), rms = [0, 1, 2].map((k) => Math.sqrt(recent.reduce((s, p) => s + p.r[k] ** 2, 0) / recent.length)), axis = rms.indexOf(Math.max(...rms)), peak = rms[axis] * Math.SQRT2
      out.trace = recent.filter((_, i) => i % Math.max(1, Math.floor(recent.length / 90)) === 0).map((p) => p.r[axis] / Math.max(peak * 1.15, 12)); if (rms[axis] < 4) return out
      // Upward zero crossings, each after a real swing the other way, so noise near zero is not counted.
      const up: number[] = []; let armed = false; for (let i = 1; i < pts.length; i++) { const x = pts[i - 1].r[axis], y = pts[i].r[axis]; if (y < -0.35 * peak) armed = true; if (armed && x < 0 && y >= 0) { up.push(pts[i - 1].t + ((pts[i].t - pts[i - 1].t) * -x) / (y - x)); armed = false } }
      const T = up.slice(1).map((t, i) => (t - up[i]) / 1000); let from = T.length; while (from > 0 && Math.abs(T[from - 1] - T[T.length - 1]) < 0.12 * T[T.length - 1]) from-- // only the steady run at the end
      const use = T.slice(from); out.state = 'timing'; out.swings = use.length; if (!use.length) return out
      const m = use.reduce((a, b) => a + b, 0) / use.length, w = (2 * Math.PI) / m, th = (peak * Math.PI) / 180 / w, sd = Math.sqrt(use.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, use.length - 1)) / Math.sqrt(use.length)
      const small = m / (1 + (th * th) / 16 + (11 * th ** 4) / 3072), L = length + K2 / length; out.period = m; out.angle = (th * 180) / Math.PI; out.big = out.angle > 35
      const quarter = pts[pts.length - 1].t - m * 250, old = pts.reduce((a, p) => (Math.abs(p.t - quarter) < Math.abs(a.t - quarter) ? p : a)); out.now = Math.max(-1, Math.min(1, ((old.r[axis] / w) * Math.PI) / 180))
      out.g = (4 * Math.PI ** 2 * L) / small ** 2; out.err = out.g * Math.hypot((2 * sd) / m, 0.005 / length); if (use.length >= 5) out.state = 'done'; return out
    },
  }
}
export type SwingMeter = ReturnType<typeof createSwing>
