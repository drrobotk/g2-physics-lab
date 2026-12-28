// Numbers and texts. PDG = S. Navas et al., Phys. Rev. D 110, 030001 (2024). CODATA = 2022 adjustment.
// Greek and bars here are drawn into images. Anything sent as glasses text is plain ASCII.
export const CONST = { c: 299792458, h: 6.62607015e-34, hbar: 1.054571817e-34, e: 1.602176634e-19, kB: 1.380649e-23, alpha: 7.2973525643e-3, me: 0.51099895069, mp: 938.27208943, mn: 939.56542052, mmu: 105.6583755, GN: 6.6743e-11 }

/** Quantum numbers carried along the arrow: charge in thirds, electron number, muon number, baryon number in thirds. */
export const FIELDS = {
  e: [-3, 1, 0, 0], mu: [-3, 0, 1, 0], nue: [0, 1, 0, 0], numu: [0, 0, 1, 0], u: [2, 0, 0, 1], d: [-1, 0, 0, 1], t: [2, 0, 0, 1],
  photon: [0, 0, 0, 0], gluon: [0, 0, 0, 0], higgs: [0, 0, 0, 0], w: [-3, 0, 0, 0], // the W arrow follows W-
} as const
export type Field = keyof typeof FIELDS
export type Edge = { f: Field; a: string; b: string; label?: string; bend?: number; at?: [number, number] }
/** Nodes starting with "o" are external. x is time, 0 to 1. Arrows follow fermion number, so antiparticles point backwards. */
export type Diagram = { id: string; title: string; nodes: Record<string, [number, number]>; edges: Edge[]; left: string; right: string; formula: string; note: string }
const S4 = { oa: [0, 0.08], ob: [0, 0.92], oc: [1, 0.08], od: [1, 0.92] } as Record<string, [number, number]>
export const DIAGRAMS: Diagram[] = [
  { id: 'eemm', title: 'e+ e- -> mu+ mu-', nodes: { ...S4, v: [0.33, 0.5], w: [0.67, 0.5] }, edges: [{ f: 'e', a: 'oa', b: 'v', label: 'e^{−}' }, { f: 'e', a: 'v', b: 'ob', label: 'e^{+}' }, { f: 'photon', a: 'v', b: 'w', label: 'γ*/Z*' }, { f: 'mu', a: 'w', b: 'oc', label: 'μ^{−}' }, { f: 'mu', a: 'od', b: 'w', label: 'μ^{+}' }],
    left: 'S CHANNEL\nq^2 = s\ntimelike', right: 'ORDER\nalpha^2\nin rate', formula: 'sigma = 4 pi alpha^2 / 3s', note: 'photon only, massless, hbar=c=1' },
  { id: 'eeggt', title: 'e+ e- -> 2 gamma, t', nodes: { ...S4, v: [0.5, 0.25], w: [0.5, 0.75] }, edges: [{ f: 'e', a: 'oa', b: 'v', label: 'e^{−}' }, { f: 'e', a: 'v', b: 'w', label: 'e' }, { f: 'e', a: 'w', b: 'ob', label: 'e^{+}' }, { f: 'photon', a: 'v', b: 'oc', label: 'γ' }, { f: 'photon', a: 'w', b: 'od', label: 'γ' }],
    left: 'T CHANNEL\n1 of 2\ndiagrams', right: 'AT REST\n2 x 511\nkeV', formula: 'one photon alone is forbidden', note: 'in vacuum, by 4-momentum' },
  { id: 'eeggu', title: 'e+ e- -> 2 gamma, u', nodes: { ...S4, v: [0.4, 0.25], w: [0.4, 0.75] }, edges: [{ f: 'e', a: 'oa', b: 'v', label: 'e^{−}' }, { f: 'e', a: 'v', b: 'w', label: 'e' }, { f: 'e', a: 'w', b: 'ob', label: 'e^{+}' }, { f: 'photon', a: 'v', b: 'od', label: 'γ' }, { f: 'photon', a: 'w', b: 'oc', label: 'γ' }],
    left: 'U CHANNEL\n2 of 2\ndiagrams', right: 'POSITRONIUM\npara 2 gam\northo 3 gam', formula: 'rate ~ |M_t + M_u|^2', note: 'both diagrams, added first' },
  { id: 'compts', title: 'COMPTON, s', nodes: { ...S4, v: [0.33, 0.5], w: [0.67, 0.5] }, edges: [{ f: 'e', a: 'ob', b: 'v', label: 'e^{−}' }, { f: 'photon', a: 'oa', b: 'v', label: 'γ' }, { f: 'e', a: 'v', b: 'w', label: 'e' }, { f: 'e', a: 'w', b: 'od', label: 'e^{−}' }, { f: 'photon', a: 'w', b: 'oc', label: 'γ' }],
    left: 'S CHANNEL\n1 of 2\ndiagrams', right: 'h/(m_e c)\n2.4263\npm', formula: "l' - l = (h/m_e c)(1 - cos th)", note: 'electron free and at rest' },
  { id: 'comptu', title: 'COMPTON, u', nodes: { ...S4, v: [0.33, 0.62], w: [0.67, 0.62] }, edges: [{ f: 'e', a: 'ob', b: 'v', label: 'e^{−}' }, { f: 'photon', a: 'v', b: 'oc', label: 'γ', at: [0.93, 0.32] }, { f: 'e', a: 'v', b: 'w', label: 'e', at: [0.5, 0.78] }, { f: 'e', a: 'w', b: 'od', label: 'e^{−}' }, { f: 'photon', a: 'oa', b: 'w', label: 'γ', at: [0.07, 0.32] }],
    left: 'U CHANNEL\n2 of 2\ndiagrams', right: 'THOMSON\n0.6652\nbarn', formula: 'low energy: sigma = 8 pi r_e^2/3', note: 'full result: Klein-Nishina' },
  { id: 'beta', title: 'BETA DECAY', nodes: { oa: [0, 0.1], ob: [0, 0.24], oc: [0, 0.38], od: [1, 0.1], oe: [1, 0.24], of: [1, 0.38], v: [0.42, 0.38], w: [0.66, 0.68], og: [1, 0.62], oh: [1, 0.95] }, edges: [{ f: 'u', a: 'oa', b: 'od', label: 'u', at: [-0.04, 0.1] }, { f: 'd', a: 'ob', b: 'oe', label: 'd', at: [-0.04, 0.24] }, { f: 'd', a: 'oc', b: 'v', label: 'd', at: [-0.04, 0.38] }, { f: 'u', a: 'v', b: 'of', label: 'u', at: [1.04, 0.38] }, { f: 'w', a: 'v', b: 'w', label: 'W^{−}*', at: [0.44, 0.62] }, { f: 'e', a: 'w', b: 'og', label: 'e^{−}' }, { f: 'nue', a: 'oh', b: 'w', label: '\\bar{ν}_{e}' }],
    left: 'n -> p e-\nanti-nu_e\n878.4 s', right: 'ENDPOINT\n0.782\nMeV', formula: 'tau 878 s bottle, 888 s beam', note: 'the difference is unresolved' },
  { id: 'muon', title: 'MUON DECAY', nodes: { oa: [0, 0.3], v: [0.36, 0.3], ob: [1, 0.08], w: [0.66, 0.6], oc: [1, 0.48], od: [1, 0.94] }, edges: [{ f: 'mu', a: 'oa', b: 'v', label: 'μ^{−}' }, { f: 'numu', a: 'v', b: 'ob', label: 'ν_{μ}' }, { f: 'w', a: 'v', b: 'w', label: 'W^{−}*', at: [0.42, 0.56] }, { f: 'e', a: 'w', b: 'oc', label: 'e^{−}' }, { f: 'nue', a: 'od', b: 'w', label: '\\bar{ν}_{e}' }],
    left: 'MEAN LIFE\n2.19698\nus', right: 'E_e max\n52.8\nMeV', formula: '1/tau = G_F^2 m^5/192 pi^3', note: 'tree, m_e = 0, hbar=c=1' },
  { id: 'ggh', title: 'gg -> H -> 2 gamma', nodes: { ...S4, v: [0.2, 0.22], w: [0.2, 0.78], x: [0.36, 0.5], y: [0.62, 0.5], z: [0.8, 0.22], q: [0.8, 0.78] }, edges: [{ f: 'gluon', a: 'oa', b: 'v', label: 'g' }, { f: 'gluon', a: 'ob', b: 'w', label: 'g' }, { f: 't', a: 'v', b: 'x', label: 't' }, { f: 't', a: 'x', b: 'w' }, { f: 't', a: 'w', b: 'v' }, { f: 'higgs', a: 'x', b: 'y', label: 'H' }, { f: 'w', a: 'y', b: 'z', label: 'W' }, { f: 'w', a: 'z', b: 'q' }, { f: 'w', a: 'q', b: 'y' }, { f: 'photon', a: 'z', b: 'oc', label: 'γ' }, { f: 'photon', a: 'q', b: 'od', label: 'γ' }],
    left: 'NO TREE\nVERTEX\nloops only', right: 'BR 2 gamma\n0.227%\nSM pred.', formula: 'm_H = 125.20 +/- 0.11 GeV', note: 'main loops shown' },
  { id: 'hww', title: 'H -> W W*', nodes: { oa: [0, 0.5], v: [0.32, 0.5], w: [0.62, 0.24], x: [0.62, 0.76], oc: [1, 0.05], od: [1, 0.36], oe: [1, 0.64], of: [1, 0.95] }, edges: [{ f: 'higgs', a: 'oa', b: 'v', label: 'H' }, { f: 'w', a: 'v', b: 'w', label: 'W^{−}' }, { f: 'w', a: 'x', b: 'v', label: 'W^{+}*' }, { f: 'e', a: 'w', b: 'oc', label: 'e^{−}' }, { f: 'nue', a: 'od', b: 'w', label: '\\bar{ν}_{e}' }, { f: 'mu', a: 'oe', b: 'x', label: 'μ^{+}' }, { f: 'numu', a: 'x', b: 'of', label: 'ν_{μ}' }],
    left: 'm_H < 2m_W\none W is\noff-shell', right: 'BR WW*\n21.4%\nSM pred.', formula: 'coupling = 2 m_W^2 / v', note: 'v = 246.22 GeV' },
  { id: 'gm2', title: 'g-2, ONE LOOP', nodes: { oa: [0.06, 0.95], v: [0.3, 0.7], w: [0.5, 0.48], x: [0.7, 0.7], ob: [0.94, 0.95], oc: [0.5, 0.02] }, edges: [{ f: 'e', a: 'oa', b: 'v', label: 'e^{−}' }, { f: 'e', a: 'v', b: 'w' }, { f: 'e', a: 'w', b: 'x' }, { f: 'e', a: 'x', b: 'ob', label: 'e^{−}' }, { f: 'photon', a: 'v', b: 'x', label: 'γ', bend: 0.2, at: [0.5, 1] }, { f: 'photon', a: 'oc', b: 'w', label: 'B' }],
    left: 'SCHWINGER\nalpha/2pi\n0.0011614', right: 'MEASURED\na_e\n0.0011597', formula: 'a_e = (g-2)/2 = alpha/2pi + ...', note: 'higher loops close the gap' },
]

export type Parent = { id: string; label: string; name: string; life: string; mass: string; note: string; modes: [string, number][] }
/** Branching fractions in percent. "rest" fills a list up to 100. Measured lists are not forced (Z adds to 100.01, W to 100.13): the sampler divides by the sum. */
export const DECAYS: Parent[] = [
  { id: 'H', label: 'H', name: 'HIGGS', life: '1.6e-22 s', mass: '125.2 GeV', note: 'SM prediction at 125 GeV', modes: [['b\\bar{b}', 58.2], ['WW*', 21.4], ['gg + rest', 8.22], ['ττ', 6.27], ['c\\bar{c}', 2.89], ['ZZ*', 2.62], ['γγ + Zγ + μμ', 0.4]] },
  { id: 'Z', label: 'Z', name: 'Z BOSON', life: 'G 2.4955', mass: '91.188 GeV', note: 'modes measured separately, so they add to 100.01', modes: [['hadrons', 69.911], ['invisible', 20], ['ee', 3.3632], ['μμ', 3.3662], ['ττ', 3.3696]] },
  { id: 'W', label: 'W', name: 'W BOSON', life: 'G 2.085', mass: '80.369 GeV', note: 'modes measured separately, so they add to 100.13', modes: [['hadrons', 67.41], ['eν', 10.71], ['μν', 10.63], ['τν', 11.38]] },
  { id: 'tau', label: 'τ', name: 'TAU', life: '290.3 fs', mass: '1776.93 MeV', note: 'measured, PDG 2024', modes: [['hadrons ν', 64.79], ['eνν', 17.82], ['μνν', 17.39]] },
  { id: 'K', label: 'K^{+}', name: 'KAON+', life: '12.380 ns', mass: '493.677 MeV', note: 'measured. Filler only makes the list 100', modes: [['μν', 63.56], ['π^{+}π^{0}', 20.67], ['3π', 7.343], ['π^{0}eν', 5.07], ['π^{0}μν', 3.352], ['filler', 0.005]] },
  { id: 'pi', label: 'π^{+}', name: 'PION+', life: '26.033 ns', mass: '139.570 MeV', note: 'e nu is helicity suppressed', modes: [['μν', 99.9877], ['eν', 0.0123]] },
  { id: 'n', label: 'n', name: 'NEUTRON', life: '878.4 s', mass: '939.565 MeV', note: 'bottle 878 s, beam 888 s: not yet resolved', modes: [['p e^{−}\\bar{ν}_{e}', 100]] },
]

export type Eq = { eq: string; ascii: string; name: string; note: string }
export const EQUATIONS: Eq[] = [
  { eq: 'G_{μν} + Λg_{μν} = \\frac{8πG}{c^{4}} T_{μν}', ascii: 'G_mn + L g_mn = 8piG/c^4 T_mn', name: 'Einstein', note: 'geometry and matter' },
  { eq: 'iħ \\frac{∂ψ}{∂t} = Hψ', ascii: 'i hbar dpsi/dt = H psi', name: 'Schroedinger', note: 'unitary time evolution' },
  { eq: '(iγ^{μ}∂_{μ} − m)ψ = 0', ascii: '(i gamma.d - m) psi = 0', name: 'Dirac', note: 'spin 1/2, hbar = c = 1' },
  { eq: 'R_{12}R_{13}R_{23} = R_{23}R_{13}R_{12}', ascii: 'R12 R13 R23 = R23 R13 R12', name: 'Yang-Baxter', note: 'many-body from two-body' },
  { eq: '[x, p] = iħ', ascii: '[x, p] = i hbar', name: 'Commutator', note: 'root of uncertainty' },
  { eq: 'Δx Δp ≥ \\frac{ħ}{2}', ascii: 'Dx Dp >= hbar/2', name: 'Uncertainty', note: 'a property of states' },
  { eq: 'S = \\frac{k_{B}c^{3}A}{4Għ}', ascii: 'S = k c^3 A / (4 G hbar)', name: 'Black-hole entropy', note: 'area, not volume' },
  { eq: 'T_{H} = \\frac{ħc^{3}}{8πGMk_{B}}', ascii: 'T = hbar c^3/(8 pi G M k)', name: 'Hawking', note: 'semiclassical, unobserved' },
  { eq: '{Q_{α}, Q_{β}} = (Cγ^{μ})_{αβ}P_{μ} + …', ascii: '{Q, Q} = C gamma.P + ...', name: 'SUSY algebra', note: 'schematic, conventions vary' },
  { eq: 'δψ_{μ} = ∇_{μ}ε + … = 0', ascii: 'dpsi = D eps + ... = 0', name: 'Killing spinor', note: 'dots: flux terms' },
  { eq: 'M ≥ |Z|', ascii: 'M >= |Z|', name: 'BPS bound', note: 'equality: short multiplet' },
  { eq: 'λ = g^{2}_{YM}N = \\frac{L^{4}}{α′^{2}}', ascii: "lambda = g^2 N = L^4/alpha'^2", name: 'AdS/CFT', note: 'conjectured, 1997' },
  { eq: 'sinh \\frac{2J}{k_{B}T_{c}} = 1', ascii: 'sinh(2J / k Tc) = 1', name: 'Onsager', note: '2D Ising, k Tc/J = 2.2692' },
  { eq: 'φ_{tt} − φ_{xx} + sin φ = 0', ascii: 'phi_tt - phi_xx + sin phi = 0', name: 'Sine-Gordon', note: 'integrable, solitons' },
  { eq: '∂_{μ}F^{μν} = J^{ν}', ascii: 'd_m F^mn = J^n', name: 'Maxwell', note: 'natural units, dF=0; sign +---' },
  { eq: 'α = \\frac{e^{2}}{4πε_{0}ħc}', ascii: 'alpha = e^2/(4 pi eps0 hbar c)', name: 'Fine structure', note: '1/137.036 at q^2 = 0' },
  { eq: 'a_{e} = \\frac{α}{2π} + …', ascii: 'a_e = alpha/2pi + ...', name: 'Schwinger', note: 'a_e means (g-2)/2' },
  { eq: 'E^{2} = p^{2}c^{2} + m^{2}c^{4}', ascii: 'E^2 = (pc)^2 + (mc^2)^2', name: 'Mass shell', note: 'm is invariant' },
  { eq: 'ds^{2} = −c^{2}dt^{2} + dx^{2} + dy^{2} + dz^{2}', ascii: 'ds^2 = -c^2dt^2+dx^2+dy^2+dz^2', name: 'Interval', note: 'signature - + + +' },
  { eq: 'r_{s} = \\frac{2GM}{c^{2}}', ascii: 'r_s = 2 G M / c^2', name: 'Schwarzschild radius', note: 'Sun 2.95 km' },
  { eq: 'Z = Σ e^{−E/k_{B}T}', ascii: 'Z = sum exp(-E/kT)', name: 'Partition function', note: 'canonical ensemble' },
  { eq: 'S = k_{B} ln Ω', ascii: 'S = k ln Omega', name: 'Boltzmann', note: 'counts microstates' },
  { eq: 'E_{n} = (n + \\frac{1}{2})ħω', ascii: 'E_n = (n + 1/2) hbar omega', name: 'Oscillator', note: 'zero point included' },
  { eq: 'δφ = \\frac{6πGM}{c^{2}a(1 − e^{2})}', ascii: 'dphi = 6 pi G M/(c^2 a(1-e^2))', name: 'Perihelion', note: 'Mercury 43 arcsec/century' },
  { eq: 'P = sin^{2}2θ sin^{2}\\frac{1.27Δm^{2}L}{E}', ascii: 'P = sin^2 2th sin^2(1.27 dm2 L/E)', name: 'Neutrino mixing', note: '2 flavours; eV^2, km, GeV' },
  { eq: 'dF = 0,  d⋆F = ⋆J', ascii: 'dF = 0, d*F = *J', name: 'Maxwell, forms', note: 'natural units, coordinate free' },
  { eq: 'c = \\frac{1}{√(ε_{0}μ_{0})}', ascii: 'c = 1/sqrt(eps0 mu0)', name: 'Speed of light', note: '299792458 m/s, exact' },
  { eq: 'γ = \\frac{1}{√(1 − v^{2}/c^{2})}', ascii: 'gamma = 1/sqrt(1 - v^2/c^2)', name: 'Lorentz factor', note: 'LHC proton: 7247' },
]
/** Local calendar day, so the pick changes at midnight where the phone is. */
export const dayIndex = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
export const today = (d: Date) => EQUATIONS[((dayIndex(d) * 5) % EQUATIONS.length + EQUATIONS.length) % EQUATIONS.length]
export const todayDiagram = (d: Date) => DIAGRAMS[((dayIndex(d) * 3) % DIAGRAMS.length + DIAGRAMS.length) % DIAGRAMS.length]
/** The card is a saved snapshot and cannot read a clock, so it shows its date and never claims to be today's. */
const dmy = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
export const widgetTag = (picked: Date) => `For ${dmy(picked)}. Open app to refresh`
export const widgetState = (picked: Date | null, now: Date) => (!picked || Number.isNaN(+picked) ? 'NO DATA' : dayIndex(picked) === dayIndex(now) ? 'TODAY' : 'STALE')
