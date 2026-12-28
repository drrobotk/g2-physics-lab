// Page layout and sending. Text is native, only the centre tile animates, and one call runs at a time.
import { StartUpPageCreateResult, type EvenAppBridge } from '@evenrealities/even_hub_sdk'
import type { View } from './app.ts'
import { H, quantise, W } from './draw.ts'
import { render } from './render.ts'
import { timeout } from './store.ts'
export const stats = { images: 0, texts: 0, failed: 0, lit: 0 }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const TEXT_MS = 900
const edge = (a: string, b: string) => `${a}${'\n'.repeat(9)}${b}`
// id, name, x, y, w, h
const BOX = [[1, 'frame', 0, 0, 576, 288], [2, 'frameR', 550, 0, 26, 288], [3, 'header', 28, 2, 510, 36], [4, 'left', 8, 48, 134, 136], [5, 'right', 442, 48, 130, 136], [6, 'line', 28, 188, 520, 30], [7, 'note', 28, 216, 520, 30], [8, 'footer', 28, 248, 510, 36]] as const

export function createGlasses(bridge: EvenAppBridge, get: () => View) {
  const make = (w: number, h: number) => { const el = document.createElement('canvas'); el.width = w; el.height = h; return { el, c: el.getContext('2d', { willReadFrequently: true })!, id: 0, name: '', sent: '' } }
  const hero = { ...make(W, H), id: 9, name: 'hero' }
  let ready = false, paused = false, busy = false, dirty = false, creating = false, started = false, stopped = false, menuSig = '', sent: string[] = [], textAt = 0, key = '', holdUntil = 0, streak = 0
  const forget = () => { sent = []; hero.sent = ''; textAt = 0 }
  const words = (v: View) => [edge('┏', '┗'), edge('┓', '┛'), v.header, v.left || ' ', v.right || ' ', v.line || ' ', v.note || ' ', streak >= 3 ? 'pictures are not getting through' : v.footer || ' ']
  function page(v: View) {
    const w = words(v)
    return {
      containerTotalNum: 9,
      textObject: BOX.map(([id, name, x, y, width, height], i) => ({ containerID: id, containerName: name, xPosition: x, yPosition: y, width, height, content: w[i], paddingLength: 0, borderWidth: 0, isEventCapture: i ? 0 : 1, zOrderIndex: i })),
      imageObject: [{ containerID: 9, containerName: 'hero', xPosition: 144, yPosition: 42, width: W, height: H, zOrderIndex: 8 }],
      menuObject: { menuItems: v.menu.map((itemName, i) => ({ itemName, itemID: i + 1 })) },
    } as never
  }
  const built = (v: View) => { menuSig = v.menu.join(); forget(); sent = words(v) }
  async function create() {
    if (creating || ready || stopped) return
    creating = true
    for (let i = 0; i < 4 && !ready && !stopped; i++) {
      const v = get()
      // The create call works once per launch; after that a rebuild is the way in.
      if (!started) { started = true; ready = (await timeout(bridge.createStartUpPageContainer(page(v)) as Promise<unknown>, 3000, -1)) === StartUpPageCreateResult.success }
      if (!ready) ready = (await timeout(bridge.rebuildPageContainer(page(v)), 3000, false)) === true
      if (ready) built(v); else await sleep(1500)
    }
    creating = false; void flush()
  }
  async function image(t: typeof hero) {
    const url = t.el.toDataURL('image/png')
    if (url === t.sent) return
    const bytes = Uint8Array.from(atob(url.split(',')[1]), (ch) => ch.charCodeAt(0))
    const result = String(await timeout(bridge.updateImageRawData({ containerID: t.id, containerName: t.name, imageData: bytes } as never) as Promise<unknown>, 8000, 'timeout'))
    if (result === 'success') { t.sent = url; stats.images++; streak = 0 } else { stats.failed++; streak++; holdUntil = Date.now() + 2000; console.warn('tile failed', t.name, result) }
  }
  async function send() {
    const v = get()
    if (v.menu.join() !== menuSig) { if (await timeout(bridge.rebuildPageContainer(page(v)), 4000, false)) built(v); else stats.failed++ }
    const k = `${v.header}|${v.footer}`, now = Date.now(), turned = k !== key
    // Text once a second, or at once when the page or state changes, so it does not slow the animation.
    if (turned || now - textAt >= TEXT_MS) {
      key = k; textAt = now
      const w = words(v)
      for (let i = 2; i < 8; i++) if (w[i] !== sent[i]) { if (await timeout(bridge.textContainerUpgrade({ containerID: BOX[i][0], containerName: BOX[i][1], content: w[i] } as never), 4000, false)) { sent[i] = w[i]; stats.texts++ } else stats.failed++ }
    }
    render(hero.c, v); stats.lit = quantise(hero.c, W, H); await image(hero)
  }
  async function flush() {
    dirty = true
    if (busy || !ready || stopped || paused || Date.now() < holdUntil) return
    busy = true
    try { while (dirty && !stopped && !paused) { dirty = false; await send() } }
    catch (e) { stats.failed++; holdUntil = Date.now() + 2000; console.warn('send failed', String(e)) }
    finally { busy = false }
  }
  return { create, flush, stop: () => { stopped = true; ready = false }, again: () => { if (!paused) { forget(); void flush() } }, pause: () => { paused = true }, resume: () => { if (paused) { paused = false; menuSig = '' } }, redraw: () => { paused = false; menuSig = ''; void flush() }, get ready() { return ready } }
}
