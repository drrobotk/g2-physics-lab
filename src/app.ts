// Pages, gestures and wording. No SDK and no canvas here, so it runs under plain Node tests.
import { EQUATIONS, today } from './data.ts'
import { PLAIN } from './plain.ts'
import { SCREENS, type Sim, type Text } from './screens.ts'
export type Gesture = 'up' | 'down' | 'tap' | 'double' | 'long'
export type View = Text & { header: string; footer: string; menu: string[]; tune: boolean; sim: Sim; boot: number }
export type Saved = { page?: unknown; values?: unknown; maths?: unknown }
export const BOOT = 10
export function createApp(deps: { now: () => Date; exit: () => void; save: (s: Saved) => void }, saved: Saved = {}) {
  const values = SCREENS.map((s) => s.settings.map((x) => x.start)), env = { tilt: null as number | null }, old = (saved?.values ?? {}) as Record<string, unknown>
  SCREENS.forEach((s, i) => { const v = old[s.id]; if (Array.isArray(v) && s.id !== 'equation') s.settings.forEach((x, k) => { const n = v[k]; if (Number.isInteger(n) && n >= 0 && n < x.values.length) values[i][k] = n }) })
  values[SCREENS.length - 1][0] = EQUATIONS.indexOf(today(deps.now()))
  let page = Number.isInteger(saved?.page) && (saved.page as number) >= 0 && (saved.page as number) < SCREENS.length ? (saved.page as number) : 0
  let tune = false, held = false, which = 0, seed = 1, hint = 40, boot = 0, tiltOn = false, maths = saved?.maths === true, sim = make()
  function make() { return SCREENS[page].make(values[page], seed, env) }
  const save = () => deps.save({ page, maths, values: Object.fromEntries(SCREENS.map((s, i) => [s.id, values[i]])) })
  function go(p: number) { page = (p + SCREENS.length) % SCREENS.length; tune = held = false; which = 0; hint = 24; sim = make(); save() }
  function input(g: Gesture) {
    if (boot < BOOT) { boot = BOOT; if (g !== 'double') return }
    if (g === 'double') { if (tune) { tune = false; hint = 16; return } return deps.exit() }
    if (g === 'long') { tune = !tune; if (tune) held = false; else hint = 16; return }
    if (g === 'tap') { if (tune) which = (which + 1) % SCREENS[page].settings.length; else held = !held; return }
    const d = g === 'down' ? 1 : -1
    if (!tune) return go(page + d)
    const n = SCREENS[page].settings[which].values.length; values[page][which] = (values[page][which] + d + n) % n; sim = make(); save()
  }
  /** Choose a setting directly, from the phone. */
  function set(k: number, n: number) { if (!(n >= 0 && n < (SCREENS[page].settings[k]?.values.length ?? 0))) return; boot = BOOT; values[page][k] = n; held = false; sim = make(); save() }
  function words() { maths = !maths; boot = BOOT; save() }
  function step() { held = true; tune = false; boot = BOOT; sim.step() }
  function menu(): [string, () => void][] {
    const j = (id: string, t: string): [string, () => void] => [t, () => { boot = BOOT; go(SCREENS.findIndex((s) => s.id === id)) }]
    return [j('feynman', 'Feynman'), j('tunnel', 'Tunnelling'), j('ybe', 'Yang-Baxter'), j('soliton', 'Solitons'), j('orbit', 'Black hole'), j('equation', 'Equation'), ['Step one frame', step], ['New random run', () => { seed = (seed % 999) + 1; held = false; sim = make() }], [tiltOn ? 'Tilt: turn off' : 'Tilt gravity on', () => { tiltOn = !tiltOn; env.tilt = null; if (tiltOn) go(SCREENS.findIndex((s) => s.id === 'pendulum')) }], [maths ? 'Plain words' : 'Show the maths', words]]
  }
  return {
    input, menu, go, set, words,
    /** One frame. False when nothing moves, so nothing needs sending. */
    frame() { if (boot < BOOT) { boot++; return true } if (hint) hint--; if (held) return false; sim.step(); return true },
    view(): View {
      const s = SCREENS[page], x = s.settings[which], t = sim.text(); if (!maths) [t.line, t.note] = PLAIN[s.id](values[page])
      return { ...(boot < BOOT ? { left: '', right: '', line: 'twelve small experiments', note: '' } : t), sim, tune, boot, header: boot < BOOT ? 'PHYSICS LAB' : `${s.name}   ${page + 1}/${SCREENS.length}${tune ? '   TUNE' : held ? '   HELD' : ''}`, footer: tune ? `${x.name}: ${x.values[values[page][which]]}` : held ? 'tap: go on   menu: step one frame' : hint ? 'swipe: page   tap: hold   long press: tune' : 'simulation, not data', menu: menu().map(([m]) => m) }
    },
    tilt(v: number | null) { if (tiltOn && !(held)) env.tilt = v }, get tiltOn() { return tiltOn && SCREENS[page].id === 'pendulum' && !held }, get page() { return SCREENS[page].id }, get values() { return values[page] }, get held() { return held }, get tune() { return tune }, get maths() { return maths },
  }
}
export type App = ReturnType<typeof createApp>
