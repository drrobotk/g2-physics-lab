import { ImuReportPace, OsEventTypeList as Ev, waitForEvenAppBridge, type EvenAppBridge } from '@evenrealities/even_hub_sdk'
import { createApp, type Gesture, type Saved } from './app.ts'
import { today, todayDiagram, widgetState, widgetTag } from './data.ts'
import { H, quantise, W } from './draw.ts'
import { feynman } from './feynman.ts'
import { createGlasses, stats } from './glasses.ts'
import { render } from './render.ts'
import { SCREENS } from './screens.ts'
import { createStore, timeout } from './store.ts'
import './style.css'
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const FRAME = 250

async function main() {
  const hosted = typeof (window as any).flutter_inappwebview?.callHandler === 'function'
  const bridge: EvenAppBridge | null = hosted ? await waitForEvenAppBridge() : null
  const memory = new Map<string, string>(); let problem = '', awake = false, stopped = false, paused = false, imu = false, imuBusy = false, level: number | null = null, lastType: number | undefined, lastAt = 0
  const store = createStore(bridge ? { get: (k) => bridge.getLocalStorage(k), set: (k, v) => bridge.setLocalStorage(k, v) } : { get: async (k) => memory.get(k) ?? '', set: async (k, v) => { memory.set(k, v); return true } }, 2500, (t) => { problem = t })
  let app: ReturnType<typeof createApp> | null = null, glasses: ReturnType<typeof createGlasses> | null = null; const queued: (() => void)[] = []
  const when = (f: () => void) => { if (app) { f(); void changed() } else queued.push(f) }
  const gesture = (g: Gesture) => when(() => app!.input(g))

  // Tilt: only while the pendulum page asks for it. Uses the direction of the reading, not its size, so units do not matter.
  async function sensor() { const want = !stopped && !paused && !!app?.tiltOn; if (!bridge || imuBusy || want === imu || !glasses?.ready) return; imuBusy = true; const ok = await timeout(want ? bridge.imuControl(true, ImuReportPace.P100) : bridge.imuControl(false), 4000, false); if (ok) imu = want; else if (want) problem = 'The glasses did not start the tilt sensor.'; level = null; imuBusy = false }
  async function changed() { void sensor(); phone(); await glasses?.flush() }
  function stop() { stopped = true; if (bridge && imu) void timeout(bridge.imuControl(false), 3000, false); imu = false; glasses?.stop() }

  bridge?.onEvenHubEvent((e) => {
    const sys = e.sysEvent, src = e.textEvent ?? sys ?? e.listEvent, type = src ? src.eventType ?? Ev.CLICK_EVENT : undefined // the SDK omits a zero value
    if (type === Ev.IMU_DATA_REPORT) { const d = sys?.imuData, x = Number(d?.x), y = Number(d?.y), z = Number(d?.z); if (![x, y, z].every(Number.isFinite) || Math.hypot(x, y, z) < 1e-6) return; const a = Math.atan2(x, Math.hypot(y, z)); level ??= a; app?.tilt(a - level); return }
    if (type === Ev.SYSTEM_EXIT_EVENT || type === Ev.ABNORMAL_EXIT_EVENT) return stop()
    if (e.menuItemClickEvent) { const id = e.menuItemClickEvent.itemID ?? 0; return when(() => app!.menu()[id - 1]?.[1]()) }
    if (type !== undefined && type === lastType && Date.now() - lastAt < 150) return // one action can arrive twice
    lastType = type; lastAt = Date.now()
    const g = ({ [Ev.CLICK_EVENT]: 'tap', [Ev.DOUBLE_CLICK_EVENT]: 'double', [Ev.SCROLL_TOP_EVENT]: 'up', [Ev.SCROLL_BOTTOM_EVENT]: 'down', [Ev.LONG_PRESS_EVENT]: 'long' } as Record<number, Gesture>)[type ?? -1]
    if (g) { if (g !== 'double') { paused = false; glasses?.resume() } gesture(g) }
    else if (type === Ev.FOREGROUND_ENTER_EVENT) glasses?.again()
    else if (type === Ev.FOREGROUND_EXIT_EVENT) { paused = false; glasses?.redraw() } // also sent when the exit dialog or menu closes
  })

  let saved: Saved = {}; const raw = await store.read('plab.state', null); if (raw && typeof raw === 'object') saved = raw as Saved
  app = createApp({ now: () => new Date(), exit: () => { paused = true; glasses?.pause(); void bridge?.shutDownPageContainer(1) }, save: (s) => void store.write('plab.state', JSON.stringify(s)) }, saved)

  const pc = $<HTMLCanvasElement>('preview').getContext('2d', { willReadFrequently: true })!
  function phone() { const v = app!.view(); render(pc, v); quantise(pc, W, H); pickers(); $('head').textContent = v.header; $('left').textContent = v.left; $('right').textContent = v.right; $('line').textContent = v.line; $('note').textContent = v.note; $('foot').textContent = v.footer; $('status').textContent = problem || (hosted ? 'Running on your glasses' : 'Preview: open in the Even app to use it on glasses') }
  const pages = $<HTMLSelectElement>('page'), box = $('settings'); let shown = ''
  pages.append(...SCREENS.map((s, i) => new Option(s.name[0] + s.name.slice(1).toLowerCase(), String(i)))); pages.onchange = () => when(() => app!.go(Number(pages.value)))
  $('words').onclick = () => when(() => app!.words())
  /** Page and setting pickers follow the glasses, and are only rebuilt when the page changes. */
  function pickers() {
    const s = SCREENS.find((x) => x.id === app!.page)!; pages.value = String(SCREENS.indexOf(s)); $('words').textContent = app!.maths ? 'Plain words' : 'Show the maths'; $('predict').textContent = app!.predict ? 'Predict first: on' : 'Predict first'
    if (shown !== s.id) { shown = s.id; box.replaceChildren(...s.settings.map((x, k) => { const l = document.createElement('label'), c = document.createElement('select'); l.append(x.name, c); c.append(...x.values.map((v, i) => new Option(v, String(i)))); c.onchange = () => when(() => app!.set(k, Number(c.value))); return l })) }
    box.querySelectorAll('select').forEach((c, k) => { const v = String(app!.values[k]); if (c.value !== v) c.value = v })
  }
  $('predict').onclick = () => when(() => app!.guess())
  // Measure g: the phone's own rotation sensor. Readings stop when the screen sleeps, so ask to keep it on.
  window.addEventListener('devicemotion', (e) => { const r = e.rotationRate; if (r && app?.page === 'swing') { app.spin(e.timeStamp, r.alpha, r.beta, r.gamma); if (!awake) { awake = true; (navigator as any).wakeLock?.request('screen').catch(() => {}) } } })
  document.querySelectorAll<HTMLButtonElement>('[data-g]').forEach((b) => { b.onclick = () => gesture(b.dataset.g as Gesture) })
  if (bridge) { glasses = createGlasses(bridge, () => app!.view()); void glasses.create().then(() => sensor()) }
  queued.splice(0).forEach((f) => f())
  let picked: Date | null = null
  const refresh = () => { if (widgetState(picked, new Date()) !== 'TODAY') { picked = new Date(); void widget(picked).catch((e) => { problem = `The widget was not updated: ${String(e)}` }) } }

  /** Today's equation and diagram for the dashboard card. It changes when the app is opened, or at midnight if it is running. */
  async function widget(d: Date) {
    const e = today(d), g = todayDiagram(d), big = document.createElement('canvas'), small = document.createElement('canvas'); big.width = W; big.height = H; small.width = small.height = 100
    const b = big.getContext('2d')!, s = small.getContext('2d', { willReadFrequently: true })!; b.fillStyle = '#000'; b.fillRect(0, 0, W, H); feynman(b, { ...g, edges: g.edges.map((x) => ({ ...x, label: undefined })) }, -1)
    s.fillStyle = '#000'; s.fillRect(0, 0, 100, 100); s.drawImage(big, 20, 0, 248, 144, 0, 14, 100, 72); quantise(s, 100, 100)
    const v: Record<string, string> = { title: e.name, eq: e.ascii, note: e.note, process: g.title, state: widgetTag(d), pic: small.toDataURL('image/png').split(',')[1] }
    for (const [k, x] of Object.entries(v)) await store.write(`plab.w.${k}`, x)
  }
  // One frame at a time: the next starts when the glasses have taken the last. Hidden or locked, timers slow down, so the picture reply sets the pace instead.
  while (!stopped) {
    const t = performance.now(); let moved = false; refresh()
    if (!paused) { moved = app.frame(); await changed() }
    const left = FRAME - (performance.now() - t); if (!(document.hidden && moved && glasses?.ready && left < FRAME - 40)) await new Promise((r) => setTimeout(r, Math.max(10, left)))
  }
}
;(window as any).__lab = { stats }
void main()
