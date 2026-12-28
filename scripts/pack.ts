// Build, add the dashboard widget, check nothing private is inside, and pack.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { stdio: 'inherit' })
run('npx', ['vite', 'build'])
const URL_ = 'https://drrobotk.github.io/g2-physics-lab/widget.json', EVERY = 900 // an empty public file; the format needs an address to poll
const text = (containerID: number, containerName: string, xPosition: number, yPosition: number, width: number, height = 32) => ({ containerID, containerName, xPosition, yPosition, width, height, content: '' })
const view = (t: ReturnType<typeof text>[], x: number, y: number) => ({ containerTotalNum: t.length + 1, textObject: t, imageObject: [{ containerID: 9, containerName: 'pic', xPosition: x, yPosition: y, width: 100, height: 100 }] })
const layout = {
  card: view([text(1, 'title', 8, 8, 336), text(2, 'eq', 8, 44, 340), text(3, 'note', 8, 80, 336), text(4, 'process', 120, 150, 230), text(6, 'state', 8, 248, 340)], 8, 132),
  expanded: view([text(1, 'title', 16, 8, 400), text(2, 'eq', 16, 52, 400), text(3, 'note', 16, 92, 400), text(4, 'process', 16, 180, 400), text(6, 'state', 16, 248, 540)], 452, 60),
}
const empty: Record<string, string> = { title: 'Physics Lab', eq: 'Open the app once', note: 'to pick an equation', process: '', state: '', pic: '' }
const sample: Record<string, string> = { title: 'Yang-Baxter', eq: 'R12 R13 R23 = R23 R13 R12', note: 'many-body from two-body', process: 'COMPTON, s', state: 'For 28/12. Open app to refresh', pic: fs.readFileSync('docs/pic-sample.b64', 'utf8').trim() }
for (const v of [empty, sample]) for (const [k, x] of Object.entries(v)) if (k !== 'pic' && Buffer.byteLength(x) > 32) throw new Error(`widget ${k} is over 32 bytes`)
const keys = Object.keys(empty)
const manifest = {
  layout: 'layout.json', icon: 'icon.png',
  config: Object.fromEntries(keys.map((k) => [k, { type: 'string', source: { localStorage: `plab.w.${k}` }, required: false }])),
  interval: { seconds: EVERY },
  data: { interval: EVERY, endpoint: URL_, request: { method: 'GET', url: URL_ }, responseMap: {} },
  defaultData: { config: empty, response: {} },
  bindings: Object.fromEntries(keys.map((k) => [k, { from: `config.${k}` }])),
}
fs.mkdirSync('dist/widget', { recursive: true })
for (const [f, v] of Object.entries({ layout, manifest, fixture: { config: sample, response: {} } })) fs.writeFileSync(`dist/widget/${f}.json`, JSON.stringify(v, null, 2))
fs.copyFileSync('docs/icon-24.png', 'dist/widget/icon.png')
const all = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(path.join(d, e.name)) : [path.join(d, e.name)]))
for (const f of all('dist')) { const b = fs.readFileSync(f); for (const s of ['/root/', 'BEGIN PRIVATE', 'ts.net']) if (b.includes(s)) throw new Error(`${f} contains something private`) }
console.log(`checked ${all('dist').length} files for private keys, paths and addresses: none found`)
run('npx', ['evenhub', 'pack', 'app.json', 'dist', '--sdk-ver', '0.0.16', '-o', 'physics-lab.ehpk'])
