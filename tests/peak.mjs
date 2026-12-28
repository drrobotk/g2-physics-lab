// Brightest frame of the picture for every setting of the busy pages, in percent of the whole display (text adds about 2).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { chromium } from 'playwright-core'
const ROOT = path.resolve(import.meta.dirname, '..'), cache = path.join(os.homedir(), '.cache/ms-playwright'), sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const find = () => { for (const d of fs.readdirSync(cache).filter((x) => /^chromium-\d+$/.test(x)).sort().reverse()) for (const s of fs.readdirSync(path.join(cache, d))) { const p = path.join(cache, d, s, 'chrome'); if (fs.existsSync(p)) return p } }
const T = { js: 'text/javascript', html: 'text/html', css: 'text/css' }, srv = http.createServer((q, r) => { const f = path.join(ROOT, 'dist', q.url === '/' ? 'index.html' : q.url); if (!fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(fs.readFileSync(f)) }); await new Promise((ok) => srv.listen(0, '127.0.0.1', ok))
const b = await chromium.launch({ executablePath: find(), args: ['--no-sandbox'] }), pg = await b.newPage(); await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(3500)
const g = (k) => pg.evaluate((x) => document.querySelector(`[data-g=${x}]`).click(), k)
const ink = () => pg.evaluate(() => { const d = document.getElementById('preview').getContext('2d').getImageData(0, 0, 288, 144).data; let s = 0; for (let i = 1; i < d.length; i += 4) s += d[i]; return (100 * s) / 255 / (576 * 288) })
let worst = 0
for (const [page, count] of [[2, 3], [3, 7], [7, 5]]) { while (!(await pg.textContent('#head')).includes(` ${page}/12`)) { await g('down'); await sleep(50) } await g('long')
  for (let i = 0; i < count; i++) { let m = 0; for (let k = 0; k < 60; k++) { m = Math.max(m, await ink()); await sleep(200) } console.log(await pg.textContent('#foot'), m.toFixed(2)); worst = Math.max(worst, m); await g('down'); await sleep(50) } await g('long') }
console.log('worst', worst.toFixed(2)); await b.close(); srv.close()
