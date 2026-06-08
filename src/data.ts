import { PhysicsEquation, ProfessorMeetingNote } from './types';

export const INITIAL_EQUATIONS: PhysicsEquation[] = [
  {
    id: 's_vt',
    title: 'Linear Motion Relation (s = vt)',
    originalFormula: 's = vt',
    category: 'Mechanics',
    variables: [
      { symbol: 's', label: 'Displacement', unit: 'meters (m)', defaultValue: 10, min: 1, max: 100, step: 0.5 },
      { symbol: 'v', label: 'Velocity', unit: 'm/s', defaultValue: 5, min: 0.1, max: 20, step: 0.1 },
      { symbol: 't', label: 'Time Duration', unit: 'seconds (s)', defaultValue: 2, min: 0.1, max: 10, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Product Identity', formula: 's = vt', mathHTML: 's = v \\cdot t', description: 'Displacement is the unified accumulation of velocity over time.' },
      { index: 2, label: 'The Temporal Ratio', formula: 's / v = t', mathHTML: 's / v = t', description: 'Duration of journey as the ratio of spatial coverage to velocity.' },
      { index: 3, label: 'The Spatial Ratio', formula: 's / t = v', mathHTML: 's / t = v', description: 'Velocity represents the translation rate of space relative to time.' },
      { index: 4, label: 'The Sumarnkant Unity', formula: '1 = vt / s', mathHTML: '1 = \\frac{v \\cdot t}{s}', description: 'The absolute balance represents safe, frictionless inertial spatial translation.' }
    ],
    calculusTitle: 'Kinematic Stability derivative',
    calculusUnityState: '1 = vt / s',
    calculusGoverning: 's(v + t · a) = v² · t',
    calculusExplanation: 'By differentiating the Unity relation with time t, where ds/dt = v and dv/dt = a (acceleration), we establish that a stable kinematic state requires s(v + ta) to balance v²t. Discrepancies define external acceleration friction.',
    integrationTitle: 'Temporal Motion Coherence',
    integrationFormula: 's = ∫ (s/t) dt',
    integrationExplanation: 'In standard physics, s = ∫ v dt. In Sumarnkant Integration, substituting the relational state s/t = v defines displacement as the integrated history of the displacement-to-time ratio, highlighting spatial structure as temporally self-referential.'
  },
  {
    id: 'f_ma',
    title: 'Newton’s Second law (F = ma)',
    originalFormula: 'F = ma',
    category: 'Mechanics',
    variables: [
      { symbol: 'F', label: 'Net Force', unit: 'Newtons (N)', defaultValue: 20, min: 1, max: 200, step: 1 },
      { symbol: 'm', label: 'Inertial Mass', unit: 'kilograms (kg)', defaultValue: 4, min: 0.1, max: 50, step: 0.1 },
      { symbol: 'a', label: 'Acceleration', unit: 'm/s²', defaultValue: 5, min: 0.1, max: 25, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Force Expression', formula: 'F = ma', mathHTML: 'F = m \\cdot a', description: 'Net Force acting on an inertial mass dictates its motion change.' },
      { index: 2, label: 'The Acceleration Ratio', formula: 'F / m = a', mathHTML: 'F / m = a', description: 'Acceleration is the force scaled down by mass resistance.' },
      { index: 3, label: 'The Mass Resistance', formula: 'F / a = m', mathHTML: 'F / a = m', description: 'Inertia manifests as the amount of force needed to yield standard acceleration.' },
      { index: 4, label: 'The Sumarnkant Force Unity', formula: '1 = ma / F', mathHTML: '1 = \\frac{m \\cdot a}{F}', description: 'The dimensionless force ratio representing a perfectly balanced Newton system.' }
    ],
    calculusTitle: 'Inertial Fluctuation derivative',
    calculusUnityState: '1 = ma / F',
    calculusGoverning: 'F · (m · da/dt + a · dm/dt) = m · a · dF/dt',
    calculusExplanation: 'Differentiating the dynamic Unity state with respect to time shows how changing mass (e.g. rocket fuel burn) and force interact with acceleration to maintain structural equilibrium of relation.',
    integrationTitle: 'Action Coherence Integral',
    integrationFormula: 'Mass = ∫ (F/a) dt',
    integrationExplanation: 'Under varying acceleration, mass can be calculated as the time-integrated value of force divided by acceleration, defining inertia as a temporal average of relational stress.'
  },
  {
    id: 'p_mv',
    title: 'Linear Momentum (p = mv)',
    originalFormula: 'p = mv',
    category: 'Mechanics',
    variables: [
      { symbol: 'p', label: 'Momentum', unit: 'kg·m/s', defaultValue: 50, min: 1, max: 500, step: 1 },
      { symbol: 'm', label: 'Mass', unit: 'kg', defaultValue: 10, min: 0.1, max: 50, step: 1 },
      { symbol: 'v', label: 'Velocity', unit: 'm/s', defaultValue: 5, min: 0.1, max: 50, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Momentum Identity', formula: 'p = mv', mathHTML: 'p = m \\cdot v', description: 'Displacement inertia of matter under motion.' },
      { index: 2, label: 'The Velocity Yield', formula: 'p / m = v', mathHTML: 'p / m = v', description: 'Velocity is momentum normalized across matter quantity.' },
      { index: 3, label: 'The Mass Constant', formula: 'p / v = m', mathHTML: 'p / v = m', description: 'Mass is the resistance ratio to velocity translation.' },
      { index: 4, label: 'The Momentum Unity', formula: '1 = mv / p', mathHTML: '1 = \\frac{m \\cdot v}{p}', description: 'Fundamental preservation of momentum in closed interactions.' }
    ],
    calculusTitle: 'Force-Relational Derivative',
    calculusUnityState: '1 = mv / p',
    calculusGoverning: 'p · (m · a + v · dm/dt) = m · v · F',
    calculusExplanation: 'Substituting definitions space (dp/dt = Force, dv/dt = acceleration), we link the time-derivatives of mass, force, and acceleration to show how momentum transfers perfectly.',
    integrationTitle: 'Integral Coherence of Momentum',
    integrationFormula: 'p = ∫ (p/v) dv',
    integrationExplanation: 'Symmetric analysis of momentum showing mass as the integral over velocity increments, preserving conservation of space-action.'
  },
  {
    id: 'v_ir',
    title: 'Ohm’s Law of Resistance (V = IR)',
    originalFormula: 'V = IR',
    category: 'Electricity & Magnetism',
    variables: [
      { symbol: 'V', label: 'Electromotive Force (V)', unit: 'Volts', defaultValue: 12, min: 0.1, max: 120, step: 0.5 },
      { symbol: 'I', label: 'Electric Current (I)', unit: 'Amperes (A)', defaultValue: 3, min: 0.01, max: 20, step: 0.1 },
      { symbol: 'R', label: 'Resistance (R)', unit: 'Ohms (Ω)', defaultValue: 4, min: 0.1, max: 100, step: 0.5 }
    ],
    states: [
      { index: 1, label: 'The Voltage Driver', formula: 'V = IR', mathHTML: 'V = I \\cdot R', description: 'Potential difference driving electric currents through resistance.' },
      { index: 2, label: 'The Resistance Ratio', formula: 'V / I = R', mathHTML: 'V / I = R', description: 'Impedance is the potential barrier per unit carrier flux.' },
      { index: 3, label: 'The Current Capacity', formula: 'V / R = I', mathHTML: 'V / R = I', description: 'Current flux permitted by a material barrier at a given potential.' },
      { index: 4, label: 'The Ohm Unity', formula: '1 = IR / V', mathHTML: '1 = \\frac{I \\cdot R}{V}', description: 'Electromagnetic circuit balance representation of ideal pathways.' }
    ],
    calculusTitle: 'Transient Impedance derivative',
    calculusUnityState: '1 = IR / V',
    calculusGoverning: 'R · dI/dt + I · dR/dt = (I·R/V) · dV/dt',
    calculusExplanation: 'Analyzes instantaneous fluctuation of resistance barriers and current spikes during potential transitions.',
    integrationTitle: 'Total System Impedance History',
    integrationFormula: 'Ω_total = ∫ (V(t) / I(t)) dt',
    integrationExplanation: 'By integrating the ratio of dynamic Voltage over dynamic Current over time, the Sumarnkant Integral computes the absolute effective impedance of highly chaotic alternating current pathways.'
  },
  {
    id: 'e_mc2',
    title: 'Mass-Energy Equivalence (E = mc²)',
    originalFormula: 'E = mc²',
    category: 'Modern Physics & Curvature',
    variables: [
      { symbol: 'E', label: 'Rest Energy', unit: 'Joules (J)', defaultValue: 9000, min: 100, max: 100000, step: 100 },
      { symbol: 'm', label: 'Mass Equivalent', unit: 'kg', defaultValue: 100, min: 1, max: 1000, step: 1 },
      { symbol: 'c2', label: 'Speed of Light Square (c²)', unit: 'm²/s² (scaled)', defaultValue: 90, min: 1, max: 500, step: 1 }
    ],
    states: [
      { index: 1, label: 'The Energy Synthesis', formula: 'E = mc²', mathHTML: 'E = m \\cdot c^2', description: 'Energy liberated by total dissolution of physical matter.' },
      { index: 2, label: 'The Mass Condensation', formula: 'E / c² = m', mathHTML: 'E / c^2 = m', description: 'Matter exhibits condensed energy confined to static local spaces.' },
      { index: 3, label: 'The Velocity Constant', formula: 'E / m = c²', mathHTML: 'E / m = c^2', description: 'The absolute speed boundary limit governing spacetime translations.' },
      { index: 4, label: 'The Cosmic Unity', formula: '1 = mc² / E', mathHTML: '1 = \\frac{m \\cdot c^2}{E}', description: 'The unified symmetry bound of matter and relative light energy.' }
    ],
    calculusTitle: 'Mass-to-Energy Power derivative',
    calculusUnityState: '1 = mc² / E',
    calculusGoverning: 'dE/dt = (E/m) · dm/dt',
    calculusExplanation: 'Assuming the absolute speed of light is steady (dc/dt = 0), relativistic change yields a direct correlation between mass dissolution rates and output radiative power.',
    integrationTitle: 'Principal Energy-Action Integral',
    integrationFormula: 'Δm = (1/c²) ∫ dE',
    integrationExplanation: 'The integrated value under the Energy change timeline calculates the total Mass mass-loss or creation during intense thermodynamic or nuclear reactions.'
  },
  {
    id: 'e_hf',
    title: 'Planck Energy Relation (E = hf)',
    originalFormula: 'E = hf',
    category: 'Modern Physics & Curvature',
    variables: [
      { symbol: 'E', label: 'Photon Energy', unit: 'Joules (J)', defaultValue: 40, min: 1, max: 200, step: 1 },
      { symbol: 'h', label: 'Planck Constant (h)', unit: 'J·s', defaultValue: 8, min: 1, max: 20, step: 1 },
      { symbol: 'f', label: 'Carrier Frequency', unit: 'Hertz (Hz)', defaultValue: 5, min: 1, max: 20, step: 1 }
    ],
    states: [
      { index: 1, label: 'The Quantum Energy', formula: 'E = hf', mathHTML: 'E = h \\cdot f', description: 'Energy packaged within a singular localized wave quantum.' },
      { index: 2, label: 'The Frequency Subject', formula: 'E / h = f', mathHTML: 'E / h = f', description: 'Quantum oscillation frequency is the ratio of energy to action capacity.' },
      { index: 3, label: 'The Action Quantum', formula: 'E / f = h', mathHTML: 'E / f = h', description: 'The fundamental constant scale of universal action.' },
      { index: 4, label: 'The Quantum Unity', formula: '1 = hf / E', mathHTML: '1 = \\frac{h \\cdot f}{E}', description: 'The atomic balance point of discrete packet representation.' }
    ],
    calculusTitle: 'Spectral Flicker power',
    calculusUnityState: '1 = hf / E',
    calculusGoverning: 'dE/dt = h · df/dt',
    calculusExplanation: 'Since h remains constant, any changes inside energy state over time are directly scaled by Planck’s Constant times changes in frequency.',
    integrationTitle: 'Quantum Duration Area',
    integrationFormula: 'h = ∫ (E/f) dt',
    integrationExplanation: 'Integrating the energetic to frequency spectral ratio over temporal intervals uncovers the invariant Planck scale underpinning cosmic fabric.'
  },
  {
    id: 'g_kt',
    title: 'Einstein Spacetime Symmetry (G_μν = κ T_μν)',
    originalFormula: 'G_μν = κ T_μν',
    category: 'Modern Physics & Curvature',
    variables: [
      { symbol: 'G_munu', label: 'Spacetime Curvature (G_μν)', unit: '1/m²', defaultValue: 15, min: 0.1, max: 100, step: 0.1 },
      { symbol: 'kappa', label: 'Einstein Coupling Constant (κ)', unit: 's²/kg·m', defaultValue: 5, min: 0.1, max: 20, step: 0.1 },
      { symbol: 'T_munu', label: 'Stress-Energy Tensor (T_μν)', unit: 'kg/m·s²', defaultValue: 3, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Geometrical Constraint', formula: 'G_μν = κ T_μν', mathHTML: 'G_{\\mu\\nu} = \\kappa \\cdot T_{\\mu\\nu}', description: 'Matter tells spacetime how to curve, curvature tells matter how to move.' },
      { index: 2, label: 'The Energy Density', formula: 'G_μν / κ = T_μν', mathHTML: 'T_{\\mu\\nu} = G_{\\mu\\nu} / \\kappa', description: 'Equivalent stress matter distribution allowed for a specific curvature metric.' },
      { index: 3, label: 'The Gravitational Flux Constant', formula: 'G_μν / T_μν = κ', mathHTML: '\\kappa = G_{\\mu\\nu} / T_{\\mu\\nu}', description: 'Einstein coupling scale representing spacetime rigidity.' },
      { index: 4, label: 'The Cosmological Unity', formula: '1 = κ T_μν / G_μν', mathHTML: '1 = \\frac{\\kappa \\cdot T_{\\mu\\nu}}{G_{\\mu\\nu}}', description: 'Perfect localized gravitational field stability constant.' }
    ],
    calculusTitle: 'Gravitational Wave Fluctuation',
    calculusUnityState: '1 = κ T_μν / G_μν',
    calculusGoverning: 'dG_μν/dt = κ · dT_μν/dt',
    calculusExplanation: 'Assuming spacetime rigidity constant κ is fixed, changing matter distribution instantly dictates Curvature waves ripple propagation rates.',
    integrationTitle: 'Total Spacetime Coherence',
    integrationFormula: 'Σ = ∫ (κ T_μν / G_μν) dV',
    integrationExplanation: 'Integrating the ratio of Energy over curvature across Volume defines systemic spatial health. Singularities occur where this integral breaks away from Euclidean volumes.'
  },
  {
    id: 'schrodinger_basic',
    title: 'Schrödinger Energy (E = Hψ)',
    originalFormula: 'E = Hψ',
    category: 'Quantum Mechanics',
    variables: [
      { symbol: 'E', label: 'Eigen Energy', unit: 'Joules (J)', defaultValue: 50, min: 1, max: 500, step: 0.5 },
      { symbol: 'H', label: 'Hamiltonian Operator', unit: 'J', defaultValue: 10, min: 1, max: 100, step: 0.1 },
      { symbol: 'psi', label: 'Wavefunction (ψ)', unit: 'Amplitude', defaultValue: 5, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Eigen Value Representation', formula: 'E_total = H ψ', mathHTML: 'E = H \\cdot \\psi', description: 'Total system energy derived from Hamiltonian acting on the superposition state.' },
      { index: 2, label: 'The Hamiltonian Operator', formula: 'E / ψ = H', mathHTML: 'E / \\psi = H', description: 'The isolated operator scale.' },
      { index: 3, label: 'WaveAmplitude Relation', formula: 'E / H = ψ', mathHTML: 'E / H = \\psi', description: 'Probability amplitude derived from the state eigen energy.' },
      { index: 4, label: 'Schrödinger Unity', formula: '1 = Hψ / E', mathHTML: '1 = \\frac{H \\cdot \\psi}{E}', description: 'Perfect alignment of quantum state mapping.' }
    ],
    calculusTitle: 'Wave Collapse derivative',
    calculusUnityState: '1 = Hψ / E',
    calculusGoverning: 'dE/dt = H · dψ/dt + ψ · dH/dt',
    calculusExplanation: 'Time-variance in the measured energy bounds relies on wavefunction fluctuation and Hamiltonian variance.',
    integrationTitle: 'Probability Space Integral',
    integrationFormula: 'E_total = ∫ H dψ',
    integrationExplanation: 'Aggregating energy levels across the wave distribution.'
  },
  {
    id: 'heisenberg_unc',
    title: 'Heisenberg Uncertainty (ħ = Δx Δp)',
    originalFormula: 'ħ = Δx Δp',
    category: 'Quantum Mechanics',
    variables: [
      { symbol: 'hbar', label: 'Uncertainty Limit (ħ)', unit: 'J·s', defaultValue: 10, min: 1, max: 50, step: 0.1 },
      { symbol: 'dx', label: 'Position Δx', unit: 'meters (m)', defaultValue: 2, min: 0.1, max: 10, step: 0.1 },
      { symbol: 'dp', label: 'Momentum Δp', unit: 'kg·m/s', defaultValue: 5, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Uncertainty Boundary', formula: 'ħ = Δx Δp', mathHTML: '\\hbar = \\Delta x \\cdot \\Delta p', description: 'Absolute lower bound matrix of observative error.' },
      { index: 2, label: 'Spatial Uncertainty', formula: 'ħ / Δp = Δx', mathHTML: '\\hbar / \\Delta p = \\Delta x', description: 'Variance of physical position limits.' },
      { index: 3, label: 'Momentum Uncertainty', formula: 'ħ / Δx = Δp', mathHTML: '\\hbar / \\Delta x = \\Delta p', description: 'Limit to concurrent knowledge of translational states.' },
      { index: 4, label: 'Observer Unity', formula: '1 = Δx Δp / ħ', mathHTML: '1 = \\frac{\\Delta x \\cdot \\Delta p}{\\hbar}', description: 'Absolute observer limit saturation.' }
    ],
    calculusTitle: 'Observation Shift derivative',
    calculusUnityState: '1 = Δx Δp / ħ',
    calculusGoverning: 'dħ/dt = Δx · d(Δp)/dt + Δp · d(Δx)/dt',
    calculusExplanation: 'If observation attempts tighten spatial certainty, momentum certainty must dissolve.',
    integrationTitle: 'Error Bound Integral',
    integrationFormula: 'ħ = ∫ Δx d(Δp)',
    integrationExplanation: 'Cumulative phase-space probability restrictions.'
  }
];

export const PHYSICS_DISCOVERY_LIBRARY: PhysicsEquation[] = [
  {
    id: 'f_kx',
    title: 'Hooke\'s Law (F = kx)',
    originalFormula: 'F = kx',
    category: 'Mechanics',
    variables: [
      { symbol: 'F', label: 'Restoring Force', unit: 'Newtons (N)', defaultValue: 10, min: 0.1, max: 100, step: 0.1 },
      { symbol: 'k', label: 'Spring Constant', unit: 'N/m', defaultValue: 5, min: 0.1, max: 50, step: 0.1 },
      { symbol: 'x', label: 'Displacement', unit: 'meters (m)', defaultValue: 2, min: 0.1, max: 10, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Force Identity', formula: 'F = kx', mathHTML: 'F = k \\cdot x', description: 'Force exerted by a spring.' },
      { index: 2, label: 'Spring Constant Ratio', formula: 'F / x = k', mathHTML: 'F / x = k', description: 'Stiffness of the spring.' },
      { index: 3, label: 'Displacement Ratio', formula: 'F / k = x', mathHTML: 'F / k = x', description: 'Distance stretched or compressed.' },
      { index: 4, label: 'Hooke Unity', formula: '1 = kx / F', mathHTML: '1 = \\frac{k \\cdot x}{F}', description: 'Perfect elastic equilibrium.' }
    ],
    calculusTitle: 'Elastic Tension derivative',
    calculusUnityState: '1 = kx / F',
    calculusGoverning: 'dF/dt = k · dx/dt + x · dk/dt',
    calculusExplanation: 'Change in force over time relates to compression rate.',
    integrationTitle: 'Elastic Energy Integral',
    integrationFormula: 'W = ∫ (F/x) x dx = ∫ k x dx',
    integrationExplanation: 'Energy stored is the integral of force with respect to displacement.'
  },
  {
    id: 'q_cv',
    title: 'Capacitance Charge (Q = CV)',
    originalFormula: 'Q = CV',
    category: 'Electricity & Magnetism',
    variables: [
      { symbol: 'Q', label: 'Charge', unit: 'Coulombs (C)', defaultValue: 12, min: 0.1, max: 100, step: 0.1 },
      { symbol: 'C', label: 'Capacitance', unit: 'Farads (F)', defaultValue: 3, min: 0.1, max: 20, step: 0.1 },
      { symbol: 'V', label: 'Voltage', unit: 'Volts (V)', defaultValue: 4, min: 0.1, max: 50, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Charge Identity', formula: 'Q = CV', mathHTML: 'Q = C \\cdot V', description: 'Stored electrical charge.' },
      { index: 2, label: 'Capacitance Ratio', formula: 'Q / V = C', mathHTML: 'Q / V = C', description: 'Capacity to hold charge per volt.' },
      { index: 3, label: 'Voltage Ratio', formula: 'Q / C = V', mathHTML: 'Q / C = V', description: 'Potential difference.' },
      { index: 4, label: 'Capacitor Unity', formula: '1 = CV / Q', mathHTML: '1 = \\frac{C \\cdot V}{Q}', description: 'Electrostatic equilibrium state.' }
    ],
    calculusTitle: 'Discharge Current derivative',
    calculusUnityState: '1 = CV / Q',
    calculusGoverning: 'dQ/dt = C · dV/dt + V · dC/dt',
    calculusExplanation: 'Current is the time derivative of charge.',
    integrationTitle: 'Stored Energy Integral',
    integrationFormula: 'E = ∫ V dQ = ∫ (Q/C) dQ',
    integrationExplanation: 'Energy in a capacitor is the integral of voltage with respect to charge.'
  },
  {
    id: 'p_vi',
    title: 'Electrical Power (P = VI)',
    originalFormula: 'P = VI',
    category: 'Electricity & Magnetism',
    variables: [
      { symbol: 'P', label: 'Power', unit: 'Watts (W)', defaultValue: 24, min: 0.1, max: 200, step: 0.5 },
      { symbol: 'V', label: 'Voltage', unit: 'Volts (V)', defaultValue: 12, min: 0.1, max: 120, step: 0.5 },
      { symbol: 'I', label: 'Current', unit: 'Amperes (A)', defaultValue: 2, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Power Identity', formula: 'P = VI', mathHTML: 'P = V \\cdot I', description: 'Rate of energy transfer.' },
      { index: 2, label: 'Voltage Ratio', formula: 'P / I = V', mathHTML: 'P / I = V', description: 'Potential difference derived from power.' },
      { index: 3, label: 'Current Ratio', formula: 'P / V = I', mathHTML: 'P / V = I', description: 'Current derived from power.' },
      { index: 4, label: 'Power Unity', formula: '1 = VI / P', mathHTML: '1 = \\frac{V \\cdot I}{P}', description: 'Stable power transfer state.' }
    ],
    calculusTitle: 'Transient Power derivative',
    calculusUnityState: '1 = VI / P',
    calculusGoverning: 'dP/dt = V · dI/dt + I · dV/dt',
    calculusExplanation: 'Power fluctuation depends on voltage and current transience.',
    integrationTitle: 'Total Energy Transferred',
    integrationFormula: 'E = ∫ P dt = ∫ (VI) dt',
    integrationExplanation: 'Energy is the time integral of power.'
  },
  {
    id: 't_fd',
    title: 'Torque (τ = Fd)',
    originalFormula: 'τ = Fd',
    category: 'Mechanics',
    variables: [
      { symbol: 'tau', label: 'Torque', unit: 'N·m', defaultValue: 50, min: 1, max: 500, step: 1 },
      { symbol: 'F', label: 'Force', unit: 'Newtons (N)', defaultValue: 10, min: 0.1, max: 100, step: 0.1 },
      { symbol: 'd', label: 'Lever Arm', unit: 'meters (m)', defaultValue: 5, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Torque Identity', formula: 'τ = Fd', mathHTML: '\\tau = F \\cdot d', description: 'Rotational force moment.' },
      { index: 2, label: 'Force Ratio', formula: 'τ / d = F', mathHTML: '\\tau / d = F', description: 'Equivalent linear force.' },
      { index: 3, label: 'Distance Ratio', formula: 'τ / F = d', mathHTML: '\\tau / F = d', description: 'Effective lever arm.' },
      { index: 4, label: 'Rotational Unity', formula: '1 = Fd / τ', mathHTML: '1 = \\frac{F \\cdot d}{\\tau}', description: 'Rotational equilibrium state.' }
    ],
    calculusTitle: 'Angular Acceleration derivative',
    calculusUnityState: '1 = Fd / τ',
    calculusGoverning: 'dτ/dt = F · dd/dt + d · dF/dt',
    calculusExplanation: 'Change in torque over time.',
    integrationTitle: 'Rotational Work',
    integrationFormula: 'W = ∫ τ dθ',
    integrationExplanation: 'Work done by torque over an angle.'
  },
  {
    id: 'pe_mgy',
    title: 'Potential Energy (PE = mgy)',
    originalFormula: 'PE = W y',
    category: 'Classical Mechanics',
    variables: [
      { symbol: 'PE', label: 'Potential Energy', unit: 'Joules (J)', defaultValue: 100, min: 10, max: 1000, step: 10 },
      { symbol: 'W', label: 'Weight (mg)', unit: 'Newtons (N)', defaultValue: 10, min: 1, max: 100, step: 1 },
      { symbol: 'y', label: 'Height', unit: 'meters (m)', defaultValue: 10, min: 1, max: 100, step: 1 }
    ],
    states: [
      { index: 1, label: 'The Energy Identity', formula: 'PE = W y', mathHTML: 'PE = W \\cdot y', description: 'Stored gravitational energy over height limit.' },
      { index: 2, label: 'The Weight Gradient', formula: 'PE / y = W', mathHTML: 'PE / y = W', description: 'Force representing the spatial energy gradient.' },
      { index: 3, label: 'The Height Ratio', formula: 'PE / W = y', mathHTML: 'PE / W = y', description: 'Displacement capacity of energy against gravity.' },
      { index: 4, label: 'The Gravitational Unity', formula: '1 = W y / PE', mathHTML: '1 = \\frac{W \\cdot y}{PE}', description: 'Stable potential energy structure.' }
    ],
    calculusTitle: 'Potential Shift derivative',
    calculusUnityState: '1 = W y / PE',
    calculusGoverning: 'dPE/dt = W · dy/dt + y · dW/dt',
    calculusExplanation: 'Change in potential depends on vertical velocity and weight shifts.',
    integrationTitle: 'Total Lift Work',
    integrationFormula: 'E = ∫ W dy',
    integrationExplanation: 'Energy is the accumulation of lifting force across vertical space.'
  },
  {
    id: 'schrodinger_basic',
    title: 'Schrödinger Energy (E = Hψ)',
    originalFormula: 'E = Hψ',
    category: 'Quantum Mechanics',
    variables: [
      { symbol: 'E', label: 'Eigen Energy', unit: 'Joules (J)', defaultValue: 50, min: 1, max: 500, step: 0.5 },
      { symbol: 'H', label: 'Hamiltonian Operator', unit: 'J', defaultValue: 10, min: 1, max: 100, step: 0.1 },
      { symbol: 'psi', label: 'Wavefunction (ψ)', unit: 'Amplitude', defaultValue: 5, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Eigen Value Representation', formula: 'E_total = H ψ', mathHTML: 'E = H \\cdot \\psi', description: 'Total system energy derived from Hamiltonian acting on the superposition state.' },
      { index: 2, label: 'The Hamiltonian Operator', formula: 'E / ψ = H', mathHTML: 'E / \\psi = H', description: 'The isolated operator scale.' },
      { index: 3, label: 'WaveAmplitude Relation', formula: 'E / H = ψ', mathHTML: 'E / H = \\psi', description: 'Probability amplitude derived from the state eigen energy.' },
      { index: 4, label: 'Schrödinger Unity', formula: '1 = Hψ / E', mathHTML: '1 = \\frac{H \\cdot \\psi}{E}', description: 'Perfect alignment of quantum state mapping.' }
    ],
    calculusTitle: 'Wave Collapse derivative',
    calculusUnityState: '1 = Hψ / E',
    calculusGoverning: 'dE/dt = H · dψ/dt + ψ · dH/dt',
    calculusExplanation: 'Time-variance in the measured energy bounds relies on wavefunction fluctuation and Hamiltonian variance.',
    integrationTitle: 'Probability Space Integral',
    integrationFormula: 'E_total = ∫ H dψ',
    integrationExplanation: 'Aggregating energy levels across the wave distribution.'
  },
  {
    id: 'de_broglie',
    title: 'de Broglie Wavelength (h = λp)',
    originalFormula: 'h = λp',
    category: 'Quantum Mechanics',
    variables: [
      { symbol: 'h', label: 'Planck Action', unit: 'J·s', defaultValue: 6.626, min: 1, max: 20, step: 0.001 },
      { symbol: 'lambda', label: 'Wavelength (λ)', unit: 'meters (m)', defaultValue: 2, min: 0.1, max: 10, step: 0.1 },
      { symbol: 'p', label: 'Momentum', unit: 'kg·m/s', defaultValue: 3.313, min: 0.1, max: 20, step: 0.001 }
    ],
    states: [
      { index: 1, label: 'Action Constant', formula: 'h = λp', mathHTML: 'h = \\lambda \\cdot p', description: 'Action packaged in a quantum wave.' },
      { index: 2, label: 'Wavelength Dimension', formula: 'h / p = λ', mathHTML: 'h / p = \\lambda', description: 'Spatial frequency mapped to momentum.' },
      { index: 3, label: 'Momentum Limit', formula: 'h / λ = p', mathHTML: 'h / \\lambda = p', description: 'Translational energy linked to oscillation space.' },
      { index: 4, label: 'Quantum Action Unity', formula: '1 = λp / h', mathHTML: '1 = \\frac{\\lambda \\cdot p}{h}', description: 'Action equilibrium.' }
    ],
    calculusTitle: 'Action Drift Fluctuation',
    calculusUnityState: '1 = λp / h',
    calculusGoverning: 'dh/dt = λ · dp/dt + p · dλ/dt',
    calculusExplanation: 'Time variance of quantum action limits due to stretching wavelengths or momentum shifts.',
    integrationTitle: 'Wave-Action Integral',
    integrationFormula: 'h = ∫ λ dp',
    integrationExplanation: 'Aggregating spatial bounds over momentum defines the fundamental unit.'
  },
  {
    id: 'heisenberg_unc',
    title: 'Heisenberg Uncertainty (ħ = Δx Δp)',
    originalFormula: 'ħ = Δx Δp',
    category: 'Quantum Mechanics',
    variables: [
      { symbol: 'hbar', label: 'Uncertainty Limit (ħ)', unit: 'J·s', defaultValue: 10, min: 1, max: 50, step: 0.1 },
      { symbol: 'dx', label: 'Position Δx', unit: 'meters (m)', defaultValue: 2, min: 0.1, max: 10, step: 0.1 },
      { symbol: 'dp', label: 'Momentum Δp', unit: 'kg·m/s', defaultValue: 5, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Uncertainty Boundary', formula: 'ħ = Δx Δp', mathHTML: '\\hbar = \\Delta x \\cdot \\Delta p', description: 'Absolute lower bound matrix of observative error.' },
      { index: 2, label: 'Spatial Uncertainty', formula: 'ħ / Δp = Δx', mathHTML: '\\hbar / \\Delta p = \\Delta x', description: 'Variance of physical position limits.' },
      { index: 3, label: 'Momentum Uncertainty', formula: 'ħ / Δx = Δp', mathHTML: '\\hbar / \\Delta x = \\Delta p', description: 'Limit to concurrent knowledge of translational states.' },
      { index: 4, label: 'Observer Unity', formula: '1 = Δx Δp / ħ', mathHTML: '1 = \\frac{\\Delta x \\cdot \\Delta p}{\\hbar}', description: 'Absolute observer limit saturation.' }
    ],
    calculusTitle: 'Observation Shift derivative',
    calculusUnityState: '1 = Δx Δp / ħ',
    calculusGoverning: 'dħ/dt = Δx · d(Δp)/dt + Δp · d(Δx)/dt',
    calculusExplanation: 'If observation attempts tighten spatial certainty, momentum certainty must dissolve.',
    integrationTitle: 'Error Bound Integral',
    integrationFormula: 'ħ = ∫ Δx d(Δp)',
    integrationExplanation: 'Cumulative phase-space probability restrictions.'
  },
  {
    id: 'w_mg',
    title: 'Gravitational Weight (W = mg)',
    originalFormula: 'W = mg',
    category: 'Classical Mechanics',
    variables: [
      { symbol: 'W', label: 'Weight Force', unit: 'Newtons (N)', defaultValue: 98, min: 1, max: 1000, step: 1 },
      { symbol: 'm', label: 'Mass', unit: 'kg', defaultValue: 10, min: 0.1, max: 100, step: 0.1 },
      { symbol: 'g', label: 'Gravity Force', unit: 'm/s²', defaultValue: 9.8, min: 0.1, max: 30, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'Weight Identity', formula: 'W = mg', mathHTML: 'W = m \\cdot g', description: 'Mass anchored to planetary surface curves.' },
      { index: 2, label: 'Mass Ratio', formula: 'W / g = m', mathHTML: 'W / g = m', description: 'Inertial matter derivation.' },
      { index: 3, label: 'Gravity Constant', formula: 'W / m = g', mathHTML: 'W / m = g', description: 'Acceleration bound of planetary translation.' },
      { index: 4, label: 'Weight Unity', formula: '1 = mg / W', mathHTML: '1 = \\frac{m \\cdot g}{W}', description: 'Gravitational binding harmony.' }
    ],
    calculusTitle: 'Gravitational Drop derivative',
    calculusUnityState: '1 = mg / W',
    calculusGoverning: 'dW/dt = m · dg/dt + g · dm/dt',
    calculusExplanation: 'Change in weight depends on acceleration variances or mass dissipation.',
    integrationTitle: 'Planetary Pull Integral',
    integrationFormula: 'W = ∫ g dm',
    integrationExplanation: 'Aggregating gravity across accumulating particles defines absolute total weight.'
  },
  {
    id: 'gas_pv',
    title: 'Ideal Gas Energy (E = PV)',
    originalFormula: 'E = PV',
    category: 'Thermodynamics',
    variables: [
      { symbol: 'E', label: 'Gas Internal Energy', unit: 'Joules (J)', defaultValue: 200, min: 10, max: 2000, step: 10 },
      { symbol: 'P', label: 'Pressure', unit: 'Pascals (Pa)', defaultValue: 100, min: 10, max: 1000, step: 10 },
      { symbol: 'V', label: 'Volume', unit: 'm³', defaultValue: 2, min: 0.1, max: 20, step: 0.1 }
    ],
    states: [
      { index: 1, label: 'The Thermodynamic Identity', formula: 'E = PV', mathHTML: 'E = P \\cdot V', description: 'Total relational energy of an ideal gas boundary.' },
      { index: 2, label: 'The Pressure Density', formula: 'E / V = P', mathHTML: 'E / V = P', description: 'Pressure is the density of energy per unit volume.' },
      { index: 3, label: 'The Volumetric Expansion', formula: 'E / P = V', mathHTML: 'E / P = V', description: 'Volume permitted given a specific internal energy and pressure state.' },
      { index: 4, label: 'The Thermodynamic Unity', formula: '1 = PV / E', mathHTML: '1 = \\frac{P \\cdot V}{E}', description: 'Stable structural relation for non-fluctuating gas constraints.' }
    ],
    calculusTitle: 'Adiabatic Fluctuation derivative',
    calculusUnityState: '1 = PV / E',
    calculusGoverning: 'dE/dt = P · dV/dt + V · dP/dt',
    calculusExplanation: 'Links the rate of energy dissipation to volumetric expansion and pressure drops over time.',
    integrationTitle: 'Expansion Work Integral',
    integrationFormula: 'W = ∫ P dV',
    integrationExplanation: 'Under varying volume, the integral models total work output driven by the gas expansion.'
  },
  {
    id: 'spacetime_freq_sym',
    title: 'Time-Space-Frequency Equivalence (X=X=X)',
    originalFormula: 't(s) = d(m) / c = N / ν_Cs',
    category: 'Modern Physics & Curvature',
    variables: [
      { symbol: 't', label: 'Duration', unit: 's', defaultValue: 1, min: 1, max: 1000, step: 1 },
      { symbol: 'd', label: 'Distance', unit: 'm', defaultValue: 299792458, min: 299792458, max: 299792458000, step: 299792458 },
      { symbol: 'N', label: 'Cycles', unit: 'Cs counts', defaultValue: 9192631770, min: 9192631770, max: 9192631770000, step: 9192631770 }
    ],
    states: [
      { index: 1, label: 'The Time Identity', formula: 't = d / c = N / ν', mathHTML: 't = \\frac{d}{c} = \\frac{N}{\\nu_{Cs}}', description: 'Time strictly defined by spatial propagation of light and localized atomic cycles.' },
      { index: 2, label: 'The Space Equivalence', formula: 'd = c · t = c · (N / ν)', mathHTML: 'd = c \\cdot t = c \\cdot \\left(\\frac{N}{\\nu_{Cs}}\\right)', description: 'Space mapped perfectly to quantum atomic oscillation counts via the speed of light.' },
      { index: 3, label: 'The Frequency Projection', formula: 'N = ν · t = ν · (d / c)', mathHTML: 'N = \\nu_{Cs} \\cdot t = \\nu_{Cs} \\cdot \\left(\\frac{d}{c}\\right)', description: 'Discrete quantum boundaries (cycles) defining continuous spatial traverse.' },
      { index: 4, label: 'Absolute Tri-Symmetry (X=X=X)', formula: '9,192,631,770 = 1 s = 299,792,458 m', mathHTML: '\\Delta\\nu_{Cs} \\equiv 1\\text{ s} \\equiv c', description: 'The absolute topological identity of Time, Space, and Frequency where constants converge.' }
    ],
    calculusTitle: 'Topological Drift Deviation',
    calculusUnityState: '1 = [d / c] / [N / ν]',
    calculusGoverning: '∂t/∂d = 1 / c   |   ∂t/∂N = 1 / ν',
    calculusExplanation: 'Mathematical perfection of definition. Since c and ν_Cs are defined as exact exact constants, physical variance over infinite time mathematically equals zero.',
    integrationTitle: 'Eternal Duration Integral',
    integrationFormula: 'T = ∫ (1/c) dd = ∫ (1/ν_Cs) dN',
    integrationExplanation: 'Aggregating duration across infinite distance and infinite cycles yields perfectly conserved time with zero theoretical clock drift.'
  }
];

export const INITIAL_MEETINGS: ProfessorMeetingNote[] = [
  {
    id: '1',
    date: '2026-05-12',
    professorName: 'Dr. Arthur Sterling',
    department: 'Mathematics',
    topic: 'Sumarnkant Unity Derivative and Stability Boundaries',
    feedback: 'The math department was highly intrigued by the differentiation of the quotient BC/A towards zero. Dr. Sterling noted that this resembles non-dimensionalization used in hydrodynamic flow and could expand well into a differential geometry framework of invariants.',
    actionItems: 'Work on compiling dynamic boundary proofs for the velocity-time invariants.'
  },
  {
    id: '2',
    date: '2026-05-28',
    professorName: 'Dr. Rebecca Vance',
    department: 'Physics',
    topic: 'Applying Invariant Sigma to Gravitational Boundaries',
    feedback: 'Vance mentioned that treating the Einstein equations through the lens of a local Unity State could help quantify errors in numerical relativity. She requested to see how the derivative performs on Schwarzschild metrics.',
    actionItems: 'Apply the Sumarnkant Orbital Differential to planetary bodies with eccentric orbits.'
  }
];
