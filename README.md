# Physics Lab for Even G2

Fifteen small physics experiments on your glasses, computed live on your phone. Each page is explained in plain words, with the maths one menu press away. No account, no adverts, no tracking.

![Black holes merge](docs/img/chirp.png)
![Attractor](docs/img/attractor.png)
![Double slit](docs/img/slit.png)
![Black hole orbit](docs/img/orbit.png)

## Install
**From Even Hub:** search for "Physics Lab". It appears there once Even has approved it.

**Try it now, from this page:** you need Even G2 glasses and Developer Mode turned on in the Even app.
1. In the Even app, open the Even Hub tab and tap **Scan QR**.
2. Scan this code:

![QR code for the app](https://drrobotk.github.io/g2-physics-lab/img/qr.png)

This runs the app from GitHub, so it needs a connection to start, may stop when the phone locks, and has no dashboard card or glasses menu entry.

**Your own copy:** build it (below), change `package_id` in `app.json` to one of your own, run `npm run pack`, and upload the `.ehpk` to your Even Hub account as a private build.

**Version 1.0 was tried on real Even G2 glasses by the developer. The pages new in 1.1 have only run in the emulator so far.** What the automated tests cover, and what is not recorded, is in [docs/TESTS.md](docs/TESTS.md). Problems: [open an issue](https://github.com/drrobotk/g2-physics-lab/issues).

## Pages
| Page | What it is | Settings |
|---|---|---|
| Feynman | 10 diagrams; charge, lepton and baryon number checked at every vertex | process |
| Double slit | random hits drawn from the exact far-field pattern | which-way detector, spacing |
| Tunnelling | Schroedinger equation solved live for a 1 eV electron, beside the exact plane-wave result | barrier height, width |
| Double pendulum | RK4, with a twin started 0.001 rad away | start angle, twin |
| Lorenz | RK4, rotating view | rho |
| Decays | random decays against PDG 2024 branching fractions | particle |
| Ising | Metropolis on 36x18, drawn as domain walls | temperature |
| Yang-Baxter | both orderings, with the matrix difference computed; can be broken on purpose | rapidities, R-matrix |
| Solitons | exact sine-Gordon pairs, with the true position shift | pair, speed |
| Black hole orbit | exact Schwarzschild geodesics, to scale | margin above plunge, eccentricity |
| Attractor | a scalar field falling into an exact charged dilaton black hole; extremal holes forget its starting value, warm ones do not | charges, temperature |
| Black holes merge | lowest-order inspiral joined to the ringdown of the final Kerr hole | masses |
| Twin paradox | clocks and the ship's line of simultaneity | speed |
| Measure g | hang the phone on a string: its rotation sensor times the swing and gives your own g, with an error | string length |
| Equation | 28 equations, one picked each day | equation |

## Controls
Swipe: page. Press: hold. Long press: tune, then swipe to change and press for the next setting. Press twice: stop tuning, or leave. Menu: plain words or the maths, jump to a page, step one frame, new random run, tilt gravity.

## Predict first
In the menu, or on the phone page. A page asks what will happen before it plays. Long press switches answer, press chooses, and the header keeps score.

## Reading it honestly
- Measure g is a real measurement by your phone. Every other page is a simulation or a diagram.
- Measure g corrects for the size of the swing and for a 16 cm phone. Its error allows 5 mm in the length, plus timing scatter. Keep the Even app open and the screen on, tie the phone well, and swing it over something soft.
- Attractor: G = 1. The nine lines are exact solutions, and the tests check them against the field equations. The entropy 2 pi Q P holds for the extremal hole.
- Black holes merge: the holes start without spin. The join between inspiral and ringdown is a smooth guess, not numerical relativity, and the spiral arms are not to scale. Masses are as at the source; a real detector hears a lower pitch because of redshift.
- Higgs branching fractions are Standard Model predictions. The others are measurements, and the W modes add to 100.13% and the Z modes to 100.01% because they are measured separately. The random decays divide by that sum. For the kaon, "filler" (0.005%) only completes the list. The neutron lifetime differs between bottle (878 s) and beam (888 s) experiments, and nobody yet knows why.
- The Ising sampler is not real time, and a small lattice has no sharp transition. It starts ordered below the critical temperature and random at or above it. The edges are periodic, but walls across the edge are not drawn. The corner graph is |m| over the last 40 frames.
- Feynman diagrams are terms in a calculation, not pictures of paths. Internal lines are virtual (off-shell).
- The small double-slit sketch shows the set-up and is not to scale.
- Yang-Baxter belongs to integrable models in one space dimension, not to collisions in general. Time runs up the page.
- Formulas marked hbar=c=1 or natural units need factors put back for SI.
- The packet passes a slightly different fraction from the plane-wave T, because it holds a spread of k. The page shows the expected average.
- The pendulum runs 5 times slow.

## Widget
Shows the equation and diagram picked the last time the app was opened, with that date and "Open app to refresh". The card cannot read a clock, so it never claims to be today's. The format requires an address to poll, so it reads an empty public file: https://drrobotk.github.io/g2-physics-lab/widget.json

## Privacy
No location, microphone, account or server. The phone's rotation sensor is read on the Measure g page only and stays on the phone. The network permission is for the widget's empty file only. Policy: https://drrobotk.github.io/g2-physics-lab/privacy.html

## Build and test
Needs Node 24. The emulator walk also needs Python 3 and, on Linux, `xvfb-run`. The browser tests use Playwright's Chromium.

```
npm install
npm test                    # physics and app logic
npm run pack                # builds physics-lab.ehpk
npm run test:headless       # packed bundle in a browser
python3 tests/sim_walk.py   # Even's official simulator
```

## Licence
MIT. The app bundles the Even Hub SDK, also MIT: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). An independent app, not made by Even Realities.
