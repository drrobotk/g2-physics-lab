// Predict first: one question for each page with a clear outcome. Null when a setting has no clear answer.
import * as P from './physics.ts'
export type Quiz = { ask: string; a: string; b: string; right: 0 | 1; why: string; frames: number }
const V0 = [0.5, 0.8, 1, 1.2, 1.5, 2, 3], WIDTH = [0.1, 0.2, 0.3, 0.4, 0.6]
export const QUIZ: Record<string, (v: number[]) => Quiz | null> = {
  slit: ([w]) => ({ ask: 'One electron at a time. What builds up?', a: 'stripes', b: 'one smooth patch', right: w === 2 ? 1 : 0, why: w === 2 ? 'The detector knows the path, so no stripes.' : w ? 'Stripes, only fainter: the path is half known.' : 'Stripes, even one electron at a time.', frames: 40 }),
  tunnel: ([i, j]) => { const T = P.packetT(V0[i] / 2, Math.round(WIDTH[j] / P.NM * 10) / 10); return { ask: 'Does at least a quarter of the wave get past?', a: 'yes, a quarter', b: 'no, less', right: T > 0.25 ? 0 : 1, why: `About ${(100 * T).toFixed(T < 0.1 ? 1 : 0)}% gets through.`, frames: 62 } },
  pendulum: ([i, j]) => (j ? { ask: 'The twin starts 0.001 rad away. Later?', a: 'still together', b: 'far apart', right: i ? 1 : 0, why: i ? 'A hair of difference grew until they parted. Chaos.' : 'Small swings are orderly, so they stay together.', frames: 0 } : null),
  ising: ([i]) => (i === 2 ? null : { ask: `kT/J is ${['1.5', '2.0', '', '2.5', '3.5'][i]}. Do most magnets line up?`, a: 'yes, a magnet', b: 'no, a jumble', right: i < 2 ? 0 : 1, why: i < 2 ? 'Cold enough: they agree. The limit is 2.27.' : 'Too hot: jostling wins. The limit is 2.27.', frames: 30 }),
  ybe: ([, j]) => ({ ask: 'Three particles cross. Does the order matter?', a: 'yes', b: 'no', right: j ? 0 : 1, why: j ? 'It matters: this rule has been broken on purpose.' : 'No: both orders give the same answer.', frames: 30 }),
  soliton: ([i]) => (i === 2 ? null : { ask: 'Two waves collide. Afterwards they are...', a: 'broken up', b: 'just as before', right: 1, why: 'Same shape and speed, only shifted along.', frames: 48 }),
  orbit: () => ({ ask: 'Near a black hole, is an orbit a closed loop?', a: 'yes, an ellipse', b: 'no, it turns', right: 1, why: 'Each loop swings further round.', frames: 80 }),
  attractor: ([, j]) => ({ ask: 'Nine different starts. At the horizon?', a: 'all the same', b: 'still different', right: j ? 1 : 0, why: j ? 'A warm hole lets each one keep its start.' : 'A cold hole forgets the start. Only charge counts.', frames: 46 }),
  chirp: () => ({ ask: 'As they spiral in, the pitch of the wave...', a: 'rises', b: 'falls', right: 0, why: 'It rises to a chirp, then stops.', frames: 82 }),
  spacetime: () => ({ ask: 'The twins meet again. Who is older?', a: 'the one at home', b: 'the traveller', right: 0, why: 'The one at home. The traveller aged less.', frames: 62 }),
}
