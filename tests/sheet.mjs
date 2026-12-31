// Contact sheet of glasses screens in chosen states, drawn by the app's own code. Text is set in a stand-in font. SHEET=file.png
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const cache = path.join(os.homedir(), '.cache/ms-playwright'), find = () => { for (const d of fs.readdirSync(cache).filter((x) => /^chromium-\d+$/.test(x)).sort().reverse()) for (const s of fs.readdirSync(path.join(cache, d))) { const p = path.join(cache, d, s, 'chrome'); if (fs.existsSync(p)) return p } }
const s = await createServer({ server: { port: 4397, host: '127.0.0.1', hmr: false, fs: { strict: false } }, logLevel: 'error' }); await s.listen()
const b = await chromium.launch({ executablePath: process.env.CHROME || find(), args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1748, height: 900 } }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text()))
await p.route('**/sheet.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(3,576px);gap:10px"></body>' })); await p.goto('http://127.0.0.1:4397/sheet.html')
await p.evaluate(async () => {
  const { createApp, BOOT } = await import('/src/app.ts'), { render } = await import('/src/render.ts'), { quantise, W, H } = await import('/src/draw.ts'), { SCREENS } = await import('/src/screens.ts')
  // [page, settings, frames, options]
  const cases = [['attractor', [2, 0], 18], ['attractor', [2, 0], 47], ['attractor', [2, 2], 47], ['chirp', [0], 20], ['chirp', [0], 62], ['chirp', [0], 78], ['chirp', [3], 40, { maths: true }], ['attractor', [0, 0], 46, { maths: true }], ['swing', [30], 9], ['swing', [30], 3, { secs: 5 }], ['swing', [30], 3, { secs: 20 }], ['swing', [30], 3, { secs: 20, maths: true }], ['slit', [0, 1], 0, { quiz: 'ask' }], ['slit', [0, 1], 24, { quiz: 'run' }], ['slit', [0, 1], 45, { quiz: 'run' }]]
  for (const [id, set, frames, o = {}] of cases) {
    const app = createApp({ now: () => new Date(2026, 11, 31), exit() {}, save() {} }, { maths: !!o.maths }), n = SCREENS.findIndex((x) => x.id === id); for (let i = 0; i < BOOT; i++) app.frame(); app.go(n); set.forEach((v, k) => app.set(k, v)); for (let i = 0; i < 30; i++) app.view()
    if (o.quiz) app.guess(); if (o.quiz === 'run') app.input('tap')
    if (o.secs) for (let i = 0; i < o.secs * 60; i++) app.spin((i * 1000) / 60, Math.random() * 3, 62 * Math.cos((i / 60) * 2 * Math.PI / 1.4275) + Math.random() * 3, Math.random() * 3)
    for (let i = 0; i < frames; i++) app.frame(); const v = app.view()
    const e = document.createElement('canvas'); e.width = 576; e.height = 288; const c = e.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 576, 288)
    const t = document.createElement('canvas'); t.width = W; t.height = H; const k = t.getContext('2d', { willReadFrequently: true }); render(k, v); quantise(k, W, H); c.drawImage(t, 144, 36)
    c.font = '19px sans-serif'; c.fillStyle = '#fff'; c.textBaseline = 'top'; const put = (t, x, y) => t.split('\n').forEach((l, i) => c.fillText(l, x, y + i * 27)); put(v.header, 8, 4); put(v.left, 6, 48); put(v.right, 438, 48); put(v.line, 8, 188); put(v.note, 8, 216); put(v.footer, 8, 256)
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#4dff88'; c.fillRect(0, 0, 576, 288); document.body.append(e)
  }
})
await p.screenshot({ path: process.env.SHEET || 'shots/sheet.png', fullPage: true }); await b.close(); await s.close(); process.exit(0)
