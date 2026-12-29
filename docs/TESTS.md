# Test record, version 1.0.0, 28/12/2026
Package `physics-lab.ehpk`, sha256 `f5cf7a071c40447a37b38e1c9f88157547fd5a5cdd291d0fed250e97e97bc106`. Every suite in this table was run on this package.

| Suite | Result |
|---|---|
| Physics against exact results | 25/25 |
| App logic: all 147 setting combinations in plain words and maths, 20,000 random inputs, garbage input, phone pickers | 19/19 |
| Packed bundle with a stand-in Even bridge: damaged events, 1,000 events at once, 5 damaged saves, stuck or failing storage | 53/53 |
| Official simulator 0.9.5: 12 pages, hold, tuning, menu, maths mode, exit | 2066/2066 picture sends |
| Left running in the simulator | soak 300 s: 1135 pictures, 18 in the last 5 s; still answered a swipe |
| Dashboard card, both sizes: current, old, no data | all fit; my own rendering, not Even's |
| Gallery (`tests/gallery.mjs`), checked by eye after release | 58 drawings: diagrams, decays, equations, special settings |
| Brightest picture over every slit, barrier and Ising setting (`tests/peak.mjs`), after release | 1.22% of the display, plus about 3% for text |
| Private strings in the packed files | none |
| Rebuild | byte-identical |

## Physics checks that do not rely on the app's own formula
- Schroedinger solver: norm kept to 1e-9; transmission within 5% of the exact value averaged over the packet; free spreading within 1%.
- Orbits: perihelion advance equals the elliptic-integral result to 1e-5; weak field gives 6 pi/p; Mercury 42.98 arcsec/century.
- Solitons: satisfy the field equation; energies 16 gamma and 16 sqrt(1 - omega^2); shift 2 ln(1/v)/gamma measured from the solution.
- Yang-Baxter: residual under 1e-14, and clearly non-zero when broken.
- Ising: sampler against the exact sum over all 65,536 states of a 4x4 lattice; Yang magnetisation at kT/J 1.8 to 1%.
- Lorenz: Lyapunov exponent within 3% of 0.906. Pendulum: small-angle mode; energy drift under 2e-4 J in 60 s at 1 kg, 1 m.
- Diagrams: only Standard Model vertices; antiparticle arrows run against time.
- Particle numbers were read from the PDG 2024 PDFs.
- Tau mass 1776.93 +/- 0.09 MeV and neutron 100% p e- anti-nu_e re-read from the PDG 2024 tables.

## Known behaviour
- An event with an unreadable type looks exactly like a press in Even's SDK, so it holds the page. Press again to go on.
- Two identical swipes within 0.15 s count as one, because the glasses can report one action twice.
- The simulator has no tilt sensor or ring: tilt was tested only with a stand-in bridge.

## Real glasses
Tried on real Even G2 glasses by the developer (reported 29/12/2026).

No item-by-item result is recorded for: legibility, frame rate, long-press feel, tilt axis and sign, 5 minutes with the phone locked. The card inside the Even app. R1 ring. Battery use. Running from the QR code.

## Brightness of each simulator screen
```
sim-00-boot.png              lit  1.2%  brightness-weighted  1.1%
sim-01-feynman.png           lit  3.4%  brightness-weighted  3.3%
sim-02-slit.png              lit  4.2%  brightness-weighted  3.8%
sim-03-tunnel.png            lit  4.2%  brightness-weighted  3.8%
sim-04-pendulum.png          lit  3.5%  brightness-weighted  3.4%
sim-05-lorenz.png            lit  3.0%  brightness-weighted  2.7%
sim-06-decay.png             lit  4.3%  brightness-weighted  4.1%
sim-07-ising.png             lit  4.7%  brightness-weighted  4.1%
sim-08-ybe.png               lit  4.2%  brightness-weighted  3.9%
sim-09-soliton.png           lit  3.5%  brightness-weighted  3.3%
sim-10-orbit.png             lit  3.6%  brightness-weighted  3.3%
sim-11-spacetime.png         lit  3.6%  brightness-weighted  3.4%
sim-12-equation.png          lit  2.4%  brightness-weighted  2.2%
sim-13-held.png              lit  3.4%  brightness-weighted  3.3%
sim-15-tune.png              lit  3.9%  brightness-weighted  3.7%
sim-16-slit-partial.png      lit  4.3%  brightness-weighted  4.0%
sim-17-slit-full.png         lit  4.4%  brightness-weighted  4.1%
sim-18-neutron.png           lit  3.5%  brightness-weighted  3.4%
sim-19-ising-2.0.png         lit  3.5%  brightness-weighted  3.2%
sim-20-ising-1.5.png         lit  3.1%  brightness-weighted  2.9%
sim-21-ising-3.5.png         lit  6.5%  brightness-weighted  4.7%
sim-22-menu.png              lit  4.8%  brightness-weighted  2.9%
sim-23-exit.png              lit  0.0%  brightness-weighted  0.0%
sim-24-menu-step.png         lit  6.5%  brightness-weighted  4.7%
sim-25-menu-reseed.png       lit  6.2%  brightness-weighted  4.4%
sim-26-menu-tilt.png         lit  3.4%  brightness-weighted  3.4%
sim-27-maths.png             lit  2.9%  brightness-weighted  2.8%
sim-28-maths-tunnel.png      lit  4.0%  brightness-weighted  3.7%
sim-29-maths-slit.png        lit  3.7%  brightness-weighted  3.4%
sim-30-maths-feynman.png     lit  3.7%  brightness-weighted  3.5%
sim-31-maths-orbit.png       lit  3.2%  brightness-weighted  3.0%
sim-32-soak.png              lit  3.9%  brightness-weighted  3.5%
sim-33-after-soak.png        lit  3.2%  brightness-weighted  3.0%
```
