// One or two plain sentences for each page, true for every setting. The menu switches to the formulas and numbers.
import { DECAYS, DIAGRAMS, EQUATIONS } from './data.ts'
export const PLAIN: Record<string, (v: number[]) => [string, string]> = {
  feynman: ([i]) => [`${DIAGRAMS[i].title}: one term in a sum`, 'A diagram, not a path. Inner lines are virtual, never seen.'],
  slit: ([w]) => [['Electrons land one by one, yet stripes build up.', 'Half watching the slits makes the stripes fainter.', 'Watch which slit each one uses and the stripes vanish.'][w], 'Dots are random. The curve is the exact prediction.'],
  tunnel: ([i]) => [i > 2 ? 'An electron meets a wall it lacks the energy to climb.' : i === 2 ? 'An electron with just enough energy to reach the top.' : 'This wall is low enough to clear, yet some bounces back.', 'The wave splits: part gets through, part returns.'],
  pendulum: ([, j]) => ['Two rods joined end to end. Simple rules, tangled motion.', j ? 'The faint twin starts a hair apart. Do they stay close?' : 'Tune: turn on a twin that starts a hair apart.'],
  lorenz: ([i]) => ['A tiny model of rolling air, drawn as a path.', ['It settles to one point here.', 'It settles to one point here.', 'It may settle or stay wild here: the start decides.', 'It never repeats. This is the butterfly effect.', 'Still wild, and faster.', 'It repeats here: order inside the chaos.'][i]],
  decay: ([i]) => [`How a ${DECAYS[i].name.toLowerCase().replace(/^[zwh]/, (c) => c.toUpperCase())} falls apart, one random decay at a time.`, i ? 'Ticks show the measured chance of each way.' : 'Ticks show the predicted chance of each way.'],
  ising: ([i]) => ['Tiny magnets copy their neighbours. Lines are borders.', i < 2 ? 'Cool: they agree, and a magnet forms.' : i === 2 ? 'The tipping point: patches of every size.' : 'Hot: too much jostling, so no magnet.'],
  ybe: ([, j]) => ['Three particles cross in two different orders.', j ? 'The rule is broken here, so the order matters.' : 'Same answer both ways. That makes the model solvable.'],
  soliton: ([i]) => (i === 2 ? ['Two waves bound together, pulsing without fading.', 'An exact solution, not an approximation.'] : ['Two solitary waves meet and keep their shape.', 'They only end up shifted along.']),
  orbit: () => ['An orbit this close to a black hole does not close up.', 'Each loop swings round. Mercury does it too, very slightly.'],
  attractor: ([, j]) => ['A field near a charged black hole, started nine ways.', j ? 'This hole is warm, so each one remembers its start.' : 'This hole is cold. All nine forget and meet at the horizon.'],
  chirp: () => ['Two black holes spiral in and become one.', 'The wave rises in pitch, then rings out like a bell.'],
  swing: () => ['Hang your phone on a string and let it swing.', 'Its motion sensor times the swing. That gives gravity.'],
  spacetime: () => ['One twin flies out and back. The other stays home.', 'The traveller comes back younger. Clocks show how much.'],
  equation: ([i]) => [EQUATIONS[i].name, EQUATIONS[i].note],
}
