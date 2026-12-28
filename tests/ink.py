"""Lit share of each simulator screenshot, and a contact sheet. Usage: ink.py shots out.png"""
import glob, os, sys
from PIL import Image
fs = sorted(glob.glob(os.path.join(sys.argv[1], (sys.argv[3] if len(sys.argv) > 3 else 'sim') + '-*.png'))); W, H = 576, 288
sheet = Image.new('RGB', (W * 2 + 10, (H + 10) * ((len(fs) + 1) // 2)), (70, 70, 70)); worst = 0
for i, f in enumerate(fs):
    x = Image.open(f).convert('RGBA'); b = Image.new('RGBA', x.size, (0, 0, 0, 255)); b.alpha_composite(x); b = b.convert('RGB')
    px = list(b.split()[1].getdata()); lit = 100 * sum(v > 24 for v in px) / len(px); power = 100 * sum(px) / 255 / len(px); worst = max(worst, power)
    print(f'{os.path.basename(f):28} lit {lit:4.1f}%  brightness-weighted {power:4.1f}%'); sheet.paste(b, ((i % 2) * (W + 10), (i // 2) * (H + 10)))
sheet.save(sys.argv[2])
