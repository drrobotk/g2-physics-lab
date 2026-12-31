#!/usr/bin/env python3
"""Run the built app in Even's official simulator, and save glasses screenshots.

Needs: npm run build, the simulator dev dependency, and xvfb-run on Linux. SHOTS=dir changes the output.
"""
import http.server, json, os, shutil, signal, subprocess, sys, tempfile, threading, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST, OUT = os.path.join(ROOT, 'dist'), os.environ.get('SHOTS') or os.path.join(ROOT, 'shots')
SIM = os.environ.get('SIMULATOR') or os.path.join(ROOT, 'node_modules', '.bin', 'evenhub-simulator')
XVFB = shutil.which('xvfb-run') if sys.platform.startswith('linux') else None
if not os.path.exists(SIM) or (sys.platform.startswith('linux') and not XVFB):
    print('SKIP simulator: simulator or xvfb-run not available'); sys.exit(0)

def free():
    import socket
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

SEED = {}
HOOK = ("<script>(()=>{const seed=%s,h=window.flutter_inappwebview;if(!h)return;const f=h.callHandler.bind(h);"
        "let sends=0,bad=0;const w=console.warn;h.callHandler=async(n,raw)=>{const x=typeof raw==='string'?JSON.parse(raw):raw;"
        "if(x&&x.method==='getLocalStorage'&&x.data&&x.data.key in seed){const v=seed[x.data.key];delete seed[x.data.key];return v}"
        "const r=await f(n,raw);if(x&&x.method==='updateImageRawData'){sends++;if(r!=='success')bad++;console.log('frame '+sends+' '+r+' bad='+bad)}return r}})();"
        # A made-up phone on a 50 cm string, so Measure g has something to time.
        "setInterval(()=>{const t=performance.now()/1000,e=new Event('devicemotion');e.rotationRate={alpha:1,beta:62*Math.cos(t*2*Math.PI/1.4275),gamma:1};window.dispatchEvent(e)},16)</script>")

class Files(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('cache-control', 'no-store'); super().end_headers()
    def do_GET(self):
        if self.path.split('?')[0] in ('/', '/index.html'):
            data = open(os.path.join(DIST, 'index.html'), 'rb').read().replace(b'<head>', b'<head>' + (HOOK % json.dumps(SEED)).encode(), 1)
            self.send_response(200); self.send_header('content-type', 'text/html'); self.end_headers(); self.wfile.write(data); return
        super().do_GET()

def main():
    os.makedirs(OUT, exist_ok=True)
    port, auto = free(), free()
    server = http.server.ThreadingHTTPServer(('127.0.0.1', port), lambda *a: Files(*a, directory=DIST))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    def api(path, data=None):
        req = urllib.request.Request(f'http://127.0.0.1:{auto}{path}', data and json.dumps(data).encode(), {'content-type': 'application/json'} if data else {})
        return urllib.request.urlopen(req, timeout=15).read()
    def shot(name):
        open(os.path.join(OUT, f'{name}.png'), 'wb').write(api('/api/screenshot/glasses')); print('shot', name, flush=True)
    def press(action, wait=2.5): api('/api/input', {'action': action}); time.sleep(wait)
    home = tempfile.mkdtemp()
    env = {k: v for k, v in os.environ.items() if 'proxy' not in k.lower()}; env['HOME'] = home
    proc = subprocess.Popen(([XVFB, '-a'] if XVFB else []) + [SIM, '--automation-port', str(auto), f'http://127.0.0.1:{port}/'], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    failed = True
    try:
        for _ in range(60):
            try: api('/api/ping'); break
            except Exception: time.sleep(0.5)
        start = time.time()
        def until(s): time.sleep(max(0, start + s - time.time()))
        blank = None
        for _ in range(40): # the title screen lasts 2.5 s: wait for the first lit picture
            now = api('/api/screenshot/glasses'); blank = blank or len(now)
            if len(now) > blank + 1500: break
            time.sleep(.25)
        shot('sim-00-boot'); time.sleep(5)
        pages = ['feynman', 'slit', 'tunnel', 'pendulum', 'lorenz', 'decay', 'ising', 'ybe', 'soliton', 'orbit', 'attractor', 'chirp', 'spacetime', 'equation', 'swing']
        for i, name in enumerate(pages, 1):
            time.sleep(12 if name in ('slit', 'tunnel', 'lorenz', 'ising', 'soliton', 'orbit') else 14 if name in ('attractor', 'chirp', 'swing') else 5); shot(f'sim-{i:02}-{name}')
            press('down', .3)
        press('click', 1.5); shot('sim-16-held'); press('click', 1)
        # Settings changed in 0.2.0, tuning, menu. 
        def hold(): press('long_press', .8); press('long_press_release', 1)
        def go(n):
            for _ in range(n): press('down', 1.5)
        go(1); hold(); shot('sim-17-tune'); press('down', 7); shot('sim-17-slit-partial'); press('down', 7); shot('sim-17-slit-full'); press('down', 1.5); hold()
        go(4); hold(); press('up', 5); shot('sim-18-neutron'); press('down', 1.5); hold()
        go(1); hold(); press('up', 9); shot('sim-19-ising-2.0'); press('up', 9); shot('sim-20-ising-1.5'); press('up', 9); shot('sim-21-ising-3.5'); hold()
        press('context_menu', 2); shot('sim-22-menu'); press('context_menu', 1)
        def pick(n, name):
            press('context_menu', 1.5)
            for _ in range(n): press('down', .4)
            press('click', 2.5); shot(name)
        pick(6, 'sim-24-menu-step'); pick(7, 'sim-25-menu-reseed'); pick(8, 'sim-26-menu-tilt'); pick(9, 'sim-27-maths')
        def visit(back, name, wait):
            for _ in range(back): press('up', 1.2)
            time.sleep(wait); shot(name)
        visit(1, 'sim-28-maths-tunnel', 9); visit(1, 'sim-29-maths-slit', 7); visit(1, 'sim-30-maths-feynman', 3); visit(6, 'sim-31-maths-orbit', 9); pick(2, 'sim-31b-maths-chirp'); pick(5, 'sim-31c-predict'); press('click', 3); shot('sim-31d-predict-run'); time.sleep(22); shot('sim-31e-predict-told'); pick(5, 'sim-31f-predict-off')
        count = lambda: int([e['message'] for e in json.loads(api('/api/console'))['entries'] if e['message'].startswith('frame ')][-1].split()[1])
        soak = int(os.environ.get('SOAK', '0')) # leave it running, then check it still animates and answers a swipe
        if soak:
            a = count(); time.sleep(soak); b = count(); time.sleep(5); c = count(); shot('sim-32-soak'); press('down', 3); shot('sim-33-after-soak'); print(f'soak {soak} s: {b - a} pictures, {c - b} in the last 5 s')
            if c <= b: raise SystemExit('FAIL soak: stopped animating')
        before = [e['message'] for e in json.loads(api('/api/console'))['entries'] if e['message'].startswith('frame ')]
        press('double_click'); shot('sim-23-exit')
        entries = json.loads(api('/api/console'))['entries']
        frames = [e['message'] for e in entries if e['message'].startswith('frame ')]
        errors = [e['message'] for e in entries if e.get('level') == 'error']
        sent, bad = (lambda m: (int(m.split()[1]), int(m.split('bad=')[1])))(before[-1]); late = int(frames[-1].split('bad=')[1]) - bad # a picture already on its way when the page closes may be refused, once
        print('frames', len(frames), 'last:', frames[-1] if frames else None, 'errors:', errors[:5], 'refused at exit:', late)
        failed = not before or bad > 0 or late > 1 or bool(errors)
    finally:
        os.killpg(proc.pid, signal.SIGKILL); proc.wait(); server.shutdown(); shutil.rmtree(home, ignore_errors=True)
    print('FAIL simulator' if failed else f'PASS simulator: {sent - bad}/{sent} image sends before exit'); sys.exit(1 if failed else 0)
main()
