// Pages, gestures and wording. No SDK and no canvas here, so it runs under plain Node tests.
import { EQUATIONS, today } from './data.ts'
import { PLAIN } from './plain.ts'
import { QUIZ, type Quiz } from './quiz.ts'
import { createSwing } from './swing.ts'
import { SCREENS, type Sim, type Text } from './screens.ts'
export type Gesture = 'up' | 'down' | 'tap' | 'double' | 'long'
export type View = Text & { header: string; footer: string; menu: string[]; tune: boolean; sim: Sim; boot: number; quiz: { a: string; b: string; pick: 0 | 1 } | null }
export type Saved = { page?: unknown; values?: unknown; maths?: unknown }
export const BOOT = 10
export function createApp(deps: { now: () => Date; exit: () => void; save: (s: Saved) => void }, saved: Saved = {}) {
  const values = SCREENS.map((s) => s.settings.map((x) => x.start)), env = { tilt: null as number | null, swing: createSwing() }, old = (saved?.values ?? {}) as Record<string, unknown>
  SCREENS.forEach((s, i) => { const v = old[s.id]; if (Array.isArray(v) && s.id !== 'equation') s.settings.forEach((x, k) => { const n = v[k]; if (Number.isInteger(n) && n >= 0 && n < x.values.length) values[i][k] = n }) })
  values[SCREENS.findIndex((s) => s.id === 'equation')][0] = EQUATIONS.indexOf(today(deps.now()))
  let page = Number.isInteger(saved?.page) && (saved.page as number) >= 0 && (saved.page as number) < SCREENS.length ? (saved.page as number) : 0
  let tune = false, held = false, which = 0, seed = 1, hint = 40, boot = 0, tiltOn = false, maths = saved?.maths === true, sim = make()
  // Predict first: ask, then run until the answer shows, then tell.
  let predict = false, q: Quiz | null = null, stage: 'off' | 'ask' | 'run' | 'told' = 'off', pick: 0 | 1 = 0, ran = 0, right = 0, asked = 0
  function pose() { q = predict ? QUIZ[SCREENS[page].id]?.(values[page]) ?? null : null; stage = q ? 'ask' : 'off'; pick = 0; ran = 0 }
  function make() { return SCREENS[page].make(values[page], seed, env) }
  const save = () => deps.save({ page, maths, values: Object.fromEntries(SCREENS.map((s, i) => [s.id, values[i]])) })
  function go(p: number) { page = (p + SCREENS.length) % SCREENS.length; tune = held = false; which = 0; hint = 24; sim = make(); pose(); save() }
  function input(g: Gesture) {
    if (boot < BOOT) { boot = BOOT; if (g !== 'double') return }
    if (stage === 'ask' && g === 'long') { pick = pick ? 0 : 1; return }
    if (stage === 'ask' && g === 'tap') { stage = 'run'; return }
    if (g === 'double') { if (tune) { tune = false; hint = 16; return } return deps.exit() }
    if (g === 'long') { tune = !tune; if (tune) held = false; else hint = 16; return }
    if (g === 'tap') { if (tune) which = (which + 1) % SCREENS[page].settings.length; else held = !held; return }
    const d = g === 'down' ? 1 : -1
    if (!tune) return go(page + d)
    const n = SCREENS[page].settings[which].values.length; values[page][which] = (values[page][which] + d + n) % n; sim = make(); stage = 'off'; save()
  }
  /** Choose a setting directly, from the phone. */
  function set(k: number, n: number) { if (!(n >= 0 && n < (SCREENS[page].settings[k]?.values.length ?? 0))) return; boot = BOOT; values[page][k] = n; held = false; sim = make(); pose(); save() }
  function words() { maths = !maths; boot = BOOT; save() }
  function step() { if (stage === 'ask') stage = 'off'; held = true; tune = false; boot = BOOT; sim.step() }
  function menu(): [string, () => void][] {
    const j = (id: string, t: string): [string, () => void] => [t, () => { boot = BOOT; go(SCREENS.findIndex((s) => s.id === id)) }]
    return [j('swing', 'Measure g'), j('attractor', 'Attractor'), j('chirp', 'Black holes merge'), j('orbit', 'Black hole orbit'), j('equation', 'Equation'), [predict ? 'Predict first: turn off' : 'Predict first', guess], ['Step one frame', step], ['New random run', () => { seed = (seed % 999) + 1; held = false; sim = make(); pose() }], [tiltOn ? 'Tilt: turn off' : 'Tilt gravity on', () => { tiltOn = !tiltOn; env.tilt = null; if (tiltOn) go(SCREENS.findIndex((s) => s.id === 'pendulum')) }], [maths ? 'Plain words' : 'Show the maths', words]]
  }
  function guess() { predict = !predict; boot = BOOT; right = asked = 0; tune = held = false; sim = make(); if (predict && !QUIZ[SCREENS[page].id]?.(values[page])) go(SCREENS.findIndex((s, i) => !!QUIZ[s.id]?.(values[i]))); else pose() }
  /** Frames to run before telling. The pendulum's twins part when they part, so that one watches the gap. */
  const due = () => q!.frames ? ran >= q!.frames : ran > 60 && (q!.right === 0 || ran > 200 || Number(sim.text().right.split('\n')[1]?.split(' ')[0]) > 0.5)
  return {
    input, menu, go, set, words, guess,
    /** One frame. False when nothing moves, so nothing needs sending. */
    frame() { if (boot < BOOT) { boot++; return true } if (hint) hint--; if (held || stage === 'ask') return false; sim.step(); if (stage === 'run') { if (!q!.frames) for (let i = 0; i < 3; i++) sim.step(); ran++; if (due()) { stage = 'told'; asked++; if (pick === q!.right) right++ } } return true },
    view(): View {
      const s = SCREENS[page], x = s.settings[which], t = sim.text(), asking = stage === 'ask' && boot >= BOOT; if (!maths) [t.line, t.note] = PLAIN[s.id](values[page])
      if (q && stage === 'run') [t.line, t.note] = [`You said: ${pick ? q.b : q.a}`, 'watch and see']
      if (q && stage === 'told') [t.line, t.note] = [`${pick === q.right ? 'Right.' : 'Not this time.'} You said: ${pick ? q.b : q.a}`, q.why]
      if (asking) return { left: '', right: '', line: q!.ask, note: '', sim, tune: false, boot, quiz: { a: q!.a, b: q!.b, pick }, header: `PREDICT   ${s.name}`, footer: 'long press: other answer   tap: go', menu: menu().map(([m]) => m) }
      return { quiz: null, ...(boot < BOOT ? { left: '', right: '', line: 'fifteen small experiments', note: '' } : t), sim, tune, boot, header: boot < BOOT ? 'PHYSICS LAB' : `${s.name}   ${page + 1}/${SCREENS.length}${tune ? '   TUNE' : held ? '   HELD' : predict && asked ? `   ${right} of ${asked} right` : ''}`, footer: tune ? `${x.name}: ${x.values[values[page][which]]}` : held ? 'tap: go on   menu: step one frame' : hint ? 'swipe: page   tap: hold   long press: tune' : s.measured ? 'measured by your phone' : 'simulation, not data', menu: menu().map(([m]) => m) }
    },
    /** Rotation of the phone, degrees a second. */
    spin(t: number, a: number | null, b: number | null, c: number | null) { if (SCREENS[page].measured) env.swing.add(t, a, b, c) }, get predict() { return predict }, get stage() { return stage },
    tilt(v: number | null) { if (tiltOn && !(held)) env.tilt = v }, get tiltOn() { return tiltOn && SCREENS[page].id === 'pendulum' && !held }, get page() { return SCREENS[page].id }, get values() { return values[page] }, get held() { return held }, get tune() { return tune }, get maths() { return maths },
  }
}
export type App = ReturnType<typeof createApp>
