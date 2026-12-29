/* ==========================================================================
   NAUTILUS PLANISPHERE — Four-Node Interconnected Star-Wheel Planisphere
   Cardinal cross of 4 visually distinct rotating star-wheel masks meshed
   around a Central Rotation Hub with an integrated 3-zone Pressure Gauge:
     - Node α · SOLSTICE (West,  Amber   ☉) -> bridge faces RIGHT (0 rad)
     - Node β · ABYSSAL  (East,  Cyan    ☾) -> bridge faces LEFT  (π rad)
     - Node γ · ZENITH   (North, Violet  ✦) -> bridge faces DOWN  (π/2 rad)
     - Node δ · NADIR    (South, Emerald ❖) -> bridge faces UP    (-π/2 rad)
   Every node has independent star-wheel & horizon-mask rotation, inertia,
   constellation patterns, sequence badges, ballast links, and feedback.
   ========================================================================== */
(function (ns) {
  'use strict';

  function normAngle(a) {
    let r = a % (Math.PI * 2);
    if (r < 0) r += Math.PI * 2;
    return r;
  }

  function normDeg(a) {
    return Math.round((normAngle(a) * 180) / Math.PI) % 360;
  }

  function shortestAngleDist(a, b) {
    let d = normAngle(a - b);
    if (d > Math.PI) d -= Math.PI * 2;
    return Math.abs(d);
  }

  // Three escalating 4-node coordinated sequence levels (4 -> 8 -> 12 targets)
  const LEVELS = [
    {
      id: 1,
      roman: 'I',
      title: 'MERIDIAN CROSS',
      portalTier: 1,
      portalName: 'Luminous Horizon Gate',
      steps: [
        { alpha: 0, beta: 0, gamma: 0, delta: 0 } // ORION + LYRA + PEGASUS + CENTAURUS
      ]
    },
    {
      id: 2,
      roman: 'II',
      title: 'TWIN CURRENTS',
      portalTier: 2,
      portalName: 'Dual-Spiral Vortex Gate',
      steps: [
        { alpha: 1, beta: 1, gamma: 1, delta: 1 }, // CASSIOPEIA + CYGNUS + ANDROMEDA + CRUX
        { alpha: 4, beta: 3, gamma: 2, delta: 2 }  // SCORPIUS + AQUARIUS + PERSEUS + CARINA
      ]
    },
    {
      id: 3,
      roman: 'III',
      title: 'ABYSSAL ASTROLABE',
      portalTier: 3,
      portalName: 'Astral Crown Super-Gate',
      steps: [
        { alpha: 2, beta: 2, gamma: 3, delta: 3 }, // LEO + URSA MIN + AURIGA + VELA
        { alpha: 3, beta: 4, gamma: 4, delta: 4 }, // DRACO + PISCES + CORONA + PHOENIX
        { alpha: 5, beta: 5, gamma: 5, delta: 5 }  // URSA MAJ + CETUS + VEGA + HYDRA
      ]
    },
    {
      id: 4,
      roman: '★',
      title: 'GRAND CONVERGENCE',
      portalTier: 4,
      portalName: 'Sovereign Sky Convergence',
      steps: [
        { alpha: 0, beta: 0, gamma: 0, delta: 0 }, // ORION + LYRA + PEGASUS + CENTAURUS
        { alpha: 1, beta: 1, gamma: 1, delta: 1 }, // CASSIOPEIA + CYGNUS + ANDROMEDA + CRUX
        { alpha: 2, beta: 2, gamma: 3, delta: 3 }, // LEO + URSA MIN + AURIGA + VELA
        { alpha: 3, beta: 4, gamma: 4, delta: 4 }, // DRACO + PISCES + CORONA + PHOENIX
        { alpha: 4, beta: 3, gamma: 2, delta: 2 }, // SCORPIUS + AQUARIUS + PERSEUS + CARINA
        { alpha: 5, beta: 5, gamma: 5, delta: 5 }  // URSA MAJ + CETUS + VEGA + HYDRA (all 24 targets!)
      ]
    },
    {
      id: 5,
      roman: 'Ω',
      title: 'OMEGA PROTOCOL',
      portalTier: 5,
      portalName: 'Omega Prism Gate',
      steps: [
        { alpha: 1, beta: 0, gamma: 2, delta: 1 }, // Phase 1: CASSIOPEIA · LYRA · PERSEUS · CRUX
        { alpha: 2, beta: 3, gamma: 1, delta: 3 }, // Phase 2: LEO · AQUARIUS · ANDROMEDA · VELA
        { alpha: 4, beta: 2, gamma: 4, delta: 4 }, // Phase 3: SCORPIUS · URSA MIN · CORONA · PHOENIX
        { alpha: 5, beta: 5, gamma: 5, delta: 5 }  // Phase 4: URSA MAJ · CETUS · VEGA · HYDRA
      ],
      phaseAutoModes: [
        [
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.28, label: 'AUTO ↻' },
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.58, label: 'SWING ↔' },
          { mode: 'step-mask', wheelSpeed: 0, maskSpeed: Math.PI / 6, label: 'STEP ◷' }
        ],
        [
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.25, label: 'AUTO ↺' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-wheel', wheelSpeed: 0.22, maskSpeed: 0, label: 'AUTO ↻' },
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.60, label: 'SWING ↔' }
        ],
        [
          { mode: 'step-wheel', wheelSpeed: Math.PI / 6, maskSpeed: 0, label: 'STEP ◷' },
          { mode: 'auto-wheel', wheelSpeed: -0.26, maskSpeed: 0, label: 'AUTO ↺' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.32, label: 'AUTO ↻' }
        ],
        [
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.52, label: 'SWING ↔' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.30, label: 'AUTO ↻' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.30, label: 'AUTO ↺' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' }
        ]
      ]
    },
    {
      id: 6,
      roman: '✦',
      title: 'NAUTILUS SANCTUM',
      nodeCount: 5,
      portalTier: 6,
      portalName: 'Sovereign Nautilus Gate',
      steps: [
        { alpha: 0, beta: 0, gamma: 0, delta: 0, epsilon: 0 }, // Seq 1: ORION · LYRA · PEGASUS · CENTAURUS · NAUTILUS
        { alpha: 1, beta: 1, gamma: 1, delta: 1, epsilon: 1 }, // Seq 2: CASSIOPEIA · CYGNUS · ANDROMEDA · CRUX · PHOENICIA
        { alpha: 2, beta: 3, gamma: 2, delta: 3, epsilon: 3 }, // Seq 3: LEO · AQUARIUS · PERSEUS · VELA · SOLARIS
        { alpha: 5, beta: 5, gamma: 5, delta: 5, epsilon: 5 }  // Seq 4: URSA MAJ · CETUS · VEGA · HYDRA · AETHER
      ],
      phaseAutoModes: [
        [
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.22, label: 'AUTO ↻' },
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.48, label: 'SWING ↔' },
          { mode: 'step-mask', wheelSpeed: 0, maskSpeed: Math.PI / 6, label: 'STEP ◷' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.24, label: 'AUTO ↺' }
        ],
        [
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.24, label: 'AUTO ↺' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-wheel', wheelSpeed: 0.20, maskSpeed: 0, label: 'AUTO ↻' },
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.50, label: 'SWING ↔' },
          { mode: 'step-mask', wheelSpeed: 0, maskSpeed: Math.PI / 6, label: 'STEP ◷' }
        ],
        [
          { mode: 'step-wheel', wheelSpeed: Math.PI / 6, maskSpeed: 0, label: 'STEP ◷' },
          { mode: 'auto-wheel', wheelSpeed: 0.24, maskSpeed: 0, label: 'AUTO ↻' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.26, label: 'AUTO ↺' },
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.52, label: 'SWING ↔' }
        ],
        [
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.50, label: 'SWING ↔' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.26, label: 'AUTO ↺' },
          { mode: 'step-mask', wheelSpeed: 0, maskSpeed: Math.PI / 6, label: 'STEP ◷' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.28, label: 'AUTO ↻' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' }
        ]
      ]
    }
  ];

  // Constellation libraries (6 unique patterns per node = 24 total!)
  const CONSTELLATIONS = {
    alpha: [
      { name: 'ORION', angle: 0, color: '#ffcf6e', rgb: '255, 207, 110', style: 'diamond',
        stars: [[-0.36, -0.52], [0.34, -0.46], [-0.18, -0.02], [0, 0], [0.18, 0.03], [-0.32, 0.5], [0.35, 0.54]],
        edges: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]] },
      { name: 'CASSIOPEIA', angle: Math.PI / 3, color: '#ff9a76', rgb: '255, 154, 118', style: 'pulse',
        stars: [[-0.54, -0.24], [-0.24, 0.22], [0.02, -0.08], [0.28, 0.28], [0.54, -0.18]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { name: 'LEO', angle: (2 * Math.PI) / 3, color: '#ffe46b', rgb: '255, 228, 107', style: 'crown',
        stars: [[-0.46, 0.2], [-0.14, -0.28], [0.18, -0.34], [0.4, -0.16], [0.42, 0.1], [0.16, 0.14], [-0.34, 0.34]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
      { name: 'DRACO', angle: Math.PI, color: '#f5c06c', rgb: '245, 192, 108', style: 'dashed',
        stars: [[-0.44, 0.34], [-0.14, 0.4], [0.12, 0.18], [0.05, -0.08], [0.3, -0.26], [0.46, -0.44]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
      { name: 'SCORPIUS', angle: (4 * Math.PI) / 3, color: '#ff7b61', rgb: '255, 123, 97', style: 'spark',
        stars: [[-0.44, -0.36], [-0.3, -0.1], [-0.1, -0.08], [0.14, 0.1], [0.32, 0.34], [0.48, 0.16]],
        edges: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5]] },
      { name: 'URSA MAJ', angle: (5 * Math.PI) / 3, color: '#fff0b8', rgb: '255, 240, 184', style: 'halo',
        stars: [[-0.54, -0.2], [-0.28, -0.12], [-0.08, -0.02], [0.12, 0.08], [0.44, 0.04], [0.42, 0.34], [0.1, 0.34]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] }
    ],
    beta: [
      { name: 'LYRA', angle: Math.PI, color: '#46f7ea', rgb: '70, 247, 234', style: 'diamond',
        stars: [[0, -0.48], [-0.18, -0.16], [0.22, -0.08], [-0.14, 0.42], [0.26, 0.44]],
        edges: [[0, 1], [1, 2], [2, 4], [4, 3], [3, 1]] },
      { name: 'CYGNUS', angle: Math.PI + Math.PI / 3, color: '#80d4ff', rgb: '128, 212, 255', style: 'pulse',
        stars: [[0, -0.5], [0, -0.04], [0, 0.5], [-0.46, -0.04], [0.46, -0.04]],
        edges: [[0, 1], [1, 2], [3, 1], [1, 4]] },
      { name: 'URSA MIN', angle: Math.PI + (2 * Math.PI) / 3, color: '#b8fff2', rgb: '184, 255, 242', style: 'crown',
        stars: [[-0.52, 0.14], [-0.26, 0.08], [-0.04, 0.02], [0.18, -0.1], [0.46, -0.14], [0.46, 0.18], [0.18, 0.24]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
      { name: 'AQUARIUS', angle: 0, color: '#45b8ff', rgb: '69, 184, 255', style: 'dashed',
        stars: [[-0.48, 0.18], [-0.24, -0.18], [0, 0.16], [0.24, -0.16], [0.48, 0.2]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { name: 'PISCES', angle: Math.PI / 3, color: '#78e0ff', rgb: '120, 224, 255', style: 'spark',
        stars: [[-0.44, -0.34], [-0.18, -0.04], [0.04, 0.34], [0.28, 0], [0.48, -0.3]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { name: 'CETUS', angle: (2 * Math.PI) / 3, color: '#5cf5d8', rgb: '92, 245, 216', style: 'halo',
        stars: [[-0.5, 0.06], [-0.24, -0.22], [0.1, -0.24], [0.42, 0.02], [0.24, 0.28], [-0.18, 0.22]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] }
    ],
    gamma: [
      { name: 'PEGASUS', angle: Math.PI / 2, color: '#c799ff', rgb: '199, 153, 255', style: 'diamond',
        stars: [[-0.36, -0.34], [0.34, -0.34], [0.34, 0.32], [-0.36, 0.32], [-0.52, -0.52]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4]] },
      { name: 'ANDROMEDA', angle: Math.PI / 2 + Math.PI / 3, color: '#e2a6ff', rgb: '226, 166, 255', style: 'pulse',
        stars: [[-0.46, 0.24], [-0.16, 0.04], [0.16, -0.14], [0.48, -0.26], [0.02, -0.36]],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4]] },
      { name: 'PERSEUS', angle: Math.PI / 2 + (2 * Math.PI) / 3, color: '#a89eff', rgb: '168, 158, 255', style: 'crown',
        stars: [[0, -0.48], [0, -0.12], [-0.34, 0.08], [0.32, 0.04], [-0.26, 0.44], [0.28, 0.42]],
        edges: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5]] },
      { name: 'AURIGA', angle: Math.PI / 2 + Math.PI, color: '#f0b8ff', rgb: '240, 184, 255', style: 'dashed',
        stars: [[0, -0.48], [0.42, -0.14], [0.28, 0.38], [-0.28, 0.38], [-0.42, -0.14]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
      { name: 'CORONA', angle: Math.PI / 2 + (4 * Math.PI) / 3, color: '#d490ff', rgb: '212, 144, 255', style: 'spark',
        stars: [[-0.46, -0.12], [-0.3, 0.24], [0, 0.36], [0.3, 0.24], [0.46, -0.12]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
      { name: 'VEGA', angle: Math.PI / 2 + (5 * Math.PI) / 3, color: '#edd6ff', rgb: '237, 214, 255', style: 'halo',
        stars: [[0, -0.38], [-0.28, 0.16], [0.28, 0.16], [0, 0.44]],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]] }
    ],
    delta: [
      { name: 'CENTAURUS', angle: -Math.PI / 2, color: '#4ff59e', rgb: '79, 245, 158', style: 'diamond',
        stars: [[-0.44, -0.26], [-0.14, -0.02], [0.18, -0.28], [0.42, 0.14], [-0.16, 0.42], [0.26, 0.42]],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4], [3, 5]] },
      { name: 'CRUX', angle: -Math.PI / 2 + Math.PI / 3, color: '#7dffb3', rgb: '125, 255, 179', style: 'pulse',
        stars: [[0, -0.46], [0, 0.46], [-0.38, -0.06], [0.38, -0.06]],
        edges: [[0, 1], [2, 3]] },
      { name: 'CARINA', angle: -Math.PI / 2 + (2 * Math.PI) / 3, color: '#38e8a8', rgb: '56, 232, 168', style: 'crown',
        stars: [[-0.46, 0.12], [-0.14, 0.34], [0.22, 0.28], [0.46, -0.06], [0.1, -0.28]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
      { name: 'VELA', angle: -Math.PI / 2 + Math.PI, color: '#8effc8', rgb: '142, 255, 200', style: 'dashed',
        stars: [[-0.42, -0.28], [0.36, -0.34], [0.44, 0.22], [-0.28, 0.36]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]] },
      { name: 'PHOENIX', angle: -Math.PI / 2 + (4 * Math.PI) / 3, color: '#42f584', rgb: '66, 245, 132', style: 'spark',
        stars: [[0, -0.46], [-0.42, 0.04], [0, 0.18], [0.42, 0.04], [0, 0.46]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]] },
      { name: 'HYDRA', angle: -Math.PI / 2 + (5 * Math.PI) / 3, color: '#b8ffd6', rgb: '184, 255, 214', style: 'halo',
        stars: [[-0.5, 0.18], [-0.26, -0.2], [0.02, 0.12], [0.28, -0.22], [0.5, 0.14]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]] }
    ],
    epsilon: [
      { name: 'NAUTILUS', angle: -Math.PI / 2, color: '#ff9ec7', rgb: '255, 158, 199', style: 'diamond',
        stars: [[0, 0], [0.16, -0.06], [0.24, 0.16], [-0.08, 0.34], [-0.4, 0.14], [-0.44, -0.26], [0.04, -0.48]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
      { name: 'PHOENICIA', angle: -Math.PI / 2 + Math.PI / 3, color: '#ffb8d6', rgb: '255, 184, 214', style: 'pulse',
        stars: [[0, -0.44], [-0.36, -0.02], [0, 0.14], [0.36, -0.02], [0, 0.48]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]] },
      { name: 'ASTRAEA', angle: -Math.PI / 2 + (2 * Math.PI) / 3, color: '#ffd1a8', rgb: '255, 209, 168', style: 'crown',
        stars: [[-0.44, -0.22], [0, -0.42], [0.44, -0.22], [0.26, 0.34], [-0.26, 0.34]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
      { name: 'SOLARIS', angle: -Math.PI / 2 + Math.PI, color: '#ff8fb8', rgb: '255, 143, 184', style: 'dashed',
        stars: [[0, -0.48], [0, 0.48], [-0.46, 0], [0.46, 0]],
        edges: [[0, 1], [2, 3], [0, 2], [2, 1], [1, 3], [3, 0]] },
      { name: 'HYPERION', angle: -Math.PI / 2 + (4 * Math.PI) / 3, color: '#ffbede', rgb: '255, 190, 222', style: 'spark',
        stars: [[-0.46, 0.28], [-0.18, -0.18], [0.16, -0.34], [0.48, 0.08], [0.12, 0.32]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] },
      { name: 'AETHER', angle: -Math.PI / 2 + (5 * Math.PI) / 3, color: '#ffe6f2', rgb: '255, 230, 242', style: 'halo',
        stars: [[0, -0.46], [0.38, -0.14], [0.24, 0.38], [-0.24, 0.38], [-0.38, -0.14], [0, 0]],
        edges: [[0, 5], [1, 5], [2, 5], [3, 5], [4, 5], [0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] }
    ]
  };

  function createWheelStars(seed, count) {
    let s = seed >>> 0;
    const rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        a: rng() * Math.PI * 2,
        d: Math.sqrt(rng()) * 0.72,
        r: 0.65 + rng() * 1.45,
        twinkle: rng() * Math.PI * 2,
        alpha: 0.32 + rng() * 0.65
      });
    }
    return stars;
  }

  class FourNodePlanisphere {
    constructor() {
      this.cx = 0;
      this.cy = 0;
      this.nodeRadius = 96;
      this.hubRadius = 56;
      this.nodeOffset = 152;

      // Four interconnected star-wheel nodes arranged in a cardinal cross
      this.nodes = [
        this._makeNode('alpha', 'α', '☉', 'SOLSTICE', 0, -1, 0, 1013, {
          accent: '#ffbf5c', accentBright: '#ffe7b3', accentRgb: '255, 191, 92',
          rimLight: '#f3d18d', rimMid: '#a67432', rimDark: '#4f3314',
          skyCore: '#221f2a', skyEdge: '#080e17', maskFill: 'rgba(20, 16, 12, 0.74)'
        }),
        this._makeNode('beta', 'β', '☾', 'ABYSSAL', Math.PI, 1, 0, 4218, {
          accent: '#38f0e2', accentBright: '#c9fffb', accentRgb: '56, 240, 226',
          rimLight: '#9be7eb', rimMid: '#2f7f8c', rimDark: '#12333b',
          skyCore: '#06283a', skyEdge: '#020c16', maskFill: 'rgba(4, 18, 28, 0.74)'
        }),
        this._makeNode('gamma', 'γ', '✦', 'ZENITH', Math.PI / 2, 0, -1, 7731, {
          accent: '#c799ff', accentBright: '#f1e2ff', accentRgb: '199, 153, 255',
          rimLight: '#dfc8ff', rimMid: '#6a4a9a', rimDark: '#26173d',
          skyCore: '#1c1134', skyEdge: '#070514', maskFill: 'rgba(16, 10, 28, 0.74)'
        }),
        this._makeNode('delta', 'δ', '❖', 'NADIR', -Math.PI / 2, 0, 1, 9127, {
          accent: '#4ff59e', accentBright: '#d4ffe7', accentRgb: '79, 245, 158',
          rimLight: '#a6f0c8', rimMid: '#297a54', rimDark: '#0e3322',
          skyCore: '#082c22', skyEdge: '#03110d', maskFill: 'rgba(6, 22, 16, 0.74)'
        }),
        this._makeNode('epsilon', 'ε', '✧', 'SOVEREIGN', -Math.PI / 2, -0.7, 0.7, 5509, {
          accent: '#ff9ec7', accentBright: '#ffe6f2', accentRgb: '255, 158, 199',
          rimLight: '#ffd1e5', rimMid: '#9c4e74', rimDark: '#3d192b',
          skyCore: '#2d1226', skyEdge: '#100612', maskFill: 'rgba(26, 10, 22, 0.74)'
        })
      ];
      this.activeNodeCount = 4;

      // Central differential drive gear + integrated 3-zone Pressure Gauge
      this.hubAngle = 0;
      this.targetHubAngle = 0;
      this.hubVel = 0;
      this.hubHover = 0;
      this.hubFlash = 0;
      this.hubInteractGlow = 0;
      this.coupled = false; // default SPLIT so all 4 nodes can be independently calibrated
      this.controlLayer = 'wheel'; // 'wheel' | 'mask'
      this.selectedTarget = 'alpha'; // 'alpha' | 'beta' | 'gamma' | 'delta' | 'hub'
      this.gearTeethNode = 24;
      this.gearTeethHub = 16;
      this.gearRatio = this.gearTeethHub / this.gearTeethNode;

      // Dual chamber ballast (West pair linked to α/γ, East pair linked to β/δ)
      this.ballast = [0.52, 0.52];
      this.targetBallastPair = [0.52, 0.52];
      this.ballastLevel = 0.52;
      this.targetBallast = 0.52;
      this.ballastAdjustTimer = 0;
      this.ballastAdjustDir = 0;
      this.ventTimer = 0;
      this.pressureDriver = 'balanced';

      // Central Pressure Gauge
      this.pressure = 0.44;
      this.pressureDisplay = 0.44;
      this.pressureVel = 0;
      this.pressureSurge = 0;
      this.pressureFluctuation = 0; // live fast tectonic pressure oscillation
      this.pressureTrend = 0; // +1 rising, -1 falling, 0 steady
      this.pressureZone = 'safe';
      this.waveExposure = 0; // 0..1 active crushing depth gradient compression on planisphere
      this.instability = 0;
      this.overloadProgress = 0;
      this.failed = false;
      this.failureAnim = 0;
      this.peakPressurePct = 44;

      // Multi-stage puzzle state
      this.levelIndex = 0;
      this.stepIndex = 0;
      this.nodeLockState = [false, false, false, false, false];
      this.nodeWheelAligned = [false, false, false, false, false];
      this.nodeMaskAligned = [false, false, false, false, false];
      this.completedConstellations = [[], [], [], [], []];
      this.symbolPulse = { node: -1, conIdx: -1, life: 0 };
      this.puzzleSolved = false;
      this.aligned = false;
      this.alignmentPulse = 0;
      this.portalProgress = 0;
      this.movesCount = 0;
      this.ripples = [];

      // Interaction
      this.hoverTarget = null;
      this.dragging = null;

      // Portal & ballast bubbles
      this.portalSparks = [];
      for (let i = 0; i < 48; i++) {
        this.portalSparks.push({
          a: Math.random() * Math.PI * 2,
          r: Math.random(),
          y: Math.random(),
          speed: 0.28 + Math.random() * 0.55,
          size: 1.1 + Math.random() * 2.2,
          hue: ['gold', 'cyan', 'violet', 'emerald'][i % 4]
        });
      }

      this.tankBubbles = [];
      for (let t = 0; t < 4; t++) {
        const list = [];
        for (let i = 0; i < 6; i++) {
          list.push({ u: (Math.random() - 0.5) * 0.62, v: Math.random(), r: 1.0 + Math.random() * 1.8, speed: 0.24 + Math.random() * 0.34 });
        }
        this.tankBubbles.push(list);
      }

      // Dynamic mixed AUTO / MANUAL rotation patterns per node (initialized in loadLevel)
      this.nodeAutoModes = [
        { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
        { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
        { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
        { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' }
      ];
      this.autoStepTimer = 0;

      // Initialize visually distinct starting angles
      this.loadLevel(1);
    }

    _makeNode(id, symbol, glyph, title, bridgeAngle, dirX, dirY, seed, palette) {
      return {
        id, symbol, glyph, title, bridgeAngle, dirX, dirY,
        x: 0, y: 0,
        wheelAngle: 0, targetWheelAngle: 0, wheelVel: 0,
        maskAngle: 0, targetMaskAngle: 0, maskVel: 0,
        lastDir: 0, maskLastDir: 0, lastLayer: 'wheel',
        hover: 0, activeFlash: 0, interactGlow: 0, lastDetent: 0,
        constellations: CONSTELLATIONS[id],
        bgStars: createWheelStars(seed, 40),
        palette
      };
    }

    getActiveNodes() {
      return this.nodes.slice(0, this.activeNodeCount);
    }

    setLayout(cx, cy, width, height, zoom = 1) {
      this.cx = cx;
      this.cy = cy;

      if (this.activeNodeCount === 5) {
        // Grand symmetric pentagonal 5-node astrolabe layout for the Final Nautilus Sanctum
        const maxByHeight = (height * 0.64) / 4.95;
        const maxByWidth = (width * 0.62) / 4.95;
        const baseNodeR = Math.max(60, Math.min(98, Math.min(maxByHeight, maxByWidth)));
        this.nodeRadius = baseNodeR * zoom;
        this.hubRadius = this.nodeRadius * 0.66;
        this.nodeOffset = this.nodeRadius * 1.18 + this.hubRadius * 0.96;

        const orderAngles = [
          { idx: 2, a: -Math.PI / 2 },
          { idx: 1, a: -Math.PI / 2 + (2 * Math.PI) / 5 },
          { idx: 3, a: -Math.PI / 2 + (4 * Math.PI) / 5 },
          { idx: 4, a: -Math.PI / 2 + (6 * Math.PI) / 5 },
          { idx: 0, a: -Math.PI / 2 + (8 * Math.PI) / 5 }
        ];
        orderAngles.forEach(({ idx, a }) => {
          const n = this.nodes[idx];
          n.x = cx + Math.cos(a) * this.nodeOffset;
          n.y = cy + Math.sin(a) * this.nodeOffset;
          n.bridgeAngle = a + Math.PI;
          n.orbitAngle = a;
        });
        return;
      }

      const maxByHeight = (height * 0.64) / 4.85;
      const maxByWidth = (width * 0.56) / 4.4;
      const baseNodeR = Math.max(66, Math.min(108, Math.min(maxByHeight, maxByWidth)));
      this.nodeRadius = baseNodeR * zoom;
      this.hubRadius = this.nodeRadius * 0.62;
      this.nodeOffset = this.nodeRadius * 1.01 + this.hubRadius * 0.96;

      const tilt = (this.ballast[0] - this.ballast[1]) * 14;
      this.nodes[0].x = cx - this.nodeOffset; this.nodes[0].y = cy + tilt; this.nodes[0].bridgeAngle = 0;
      this.nodes[1].x = cx + this.nodeOffset; this.nodes[1].y = cy - tilt; this.nodes[1].bridgeAngle = Math.PI;
      this.nodes[2].x = cx; this.nodes[2].y = cy - this.nodeOffset; this.nodes[2].bridgeAngle = Math.PI / 2;
      this.nodes[3].x = cx; this.nodes[3].y = cy + this.nodeOffset; this.nodes[3].bridgeAngle = -Math.PI / 2;
    }

    getNodePositions() {
      const out = {
        alpha: { x: this.nodes[0].x, y: this.nodes[0].y, r: this.nodeRadius },
        beta: { x: this.nodes[1].x, y: this.nodes[1].y, r: this.nodeRadius },
        gamma: { x: this.nodes[2].x, y: this.nodes[2].y, r: this.nodeRadius },
        delta: { x: this.nodes[3].x, y: this.nodes[3].y, r: this.nodeRadius },
        hub: { x: this.cx, y: this.cy, r: this.hubRadius }
      };
      if (this.activeNodeCount === 5) {
        out.epsilon = { x: this.nodes[4].x, y: this.nodes[4].y, r: this.nodeRadius };
      }
      return out;
    }

    getCurrentLevel() {
      return LEVELS[this.levelIndex] || LEVELS[0];
    }

    getCurrentStep() {
      const lvl = this.getCurrentLevel();
      return lvl.steps[Math.min(this.stepIndex, lvl.steps.length - 1)];
    }

    getTargetConIndex(nodeIdx) {
      const step = this.getCurrentStep();
      return step[this.nodes[nodeIdx].id];
    }

    getTargetWheelAngle(nodeIdx) {
      const node = this.nodes[nodeIdx];
      if (!node) return 0;
      const conIdx = this.getTargetConIndex(nodeIdx);
      const con = conIdx !== undefined ? node.constellations[conIdx] : null;
      return con ? node.bridgeAngle - con.angle : 0;
    }

    getTargetMaskAngle() {
      return 0; // All 4 masks open straight toward the Central Hub at maskAngle = 0
    }

    loadLevel(levelNum = 1) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelNum - 1));
      this.activeNodeCount = this.getCurrentLevel().nodeCount || 4;
      this.stepIndex = 0;
      this.completedConstellations = [[], [], [], [], []];
      this.nodeLockState = [false, false, false, false, false];
      this.nodeWheelAligned = [false, false, false, false, false];
      this.nodeMaskAligned = [false, false, false, false, false];
      this.coupled = false;
      this.controlLayer = 'wheel';
      this.selectedTarget = 'alpha';
      this.puzzleSolved = false;
      this.aligned = false;
      this.alignmentPulse = 0;
      this.portalProgress = 0;
      this.movesCount = 0;
      this.autoStepTimer = 0;

      // Assign distinct mixed AUTO / MANUAL dynamic rotation patterns per level
      const patternPresets = [
        // Level I: 3 Manual + 1 gentle Auto-Mask so players learn the timing cleanly
        [
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.24, label: 'AUTO ↻' },
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' }
        ],
        // Level II: Mixed steady CCW wheel, pendulum mask, and stepped clockwork mask
        [
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-wheel', wheelSpeed: -0.18, maskSpeed: 0, label: 'AUTO ↺' },
          { mode: 'pendulum-mask', wheelSpeed: 0, maskSpeed: 0.52, label: 'SWING ↔' },
          { mode: 'step-mask', wheelSpeed: 0, maskSpeed: Math.PI / 6, label: 'STEP ◷' }
        ],
        // Level III: Multi-speed harmony across 3 automatic nodes + 1 manual anchor
        [
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-wheel', wheelSpeed: 0.26, maskSpeed: 0, label: 'AUTO ↻' },
          { mode: 'pendulum-wheel', wheelSpeed: 0.48, maskSpeed: -0.22, label: 'SWING ↔' },
          { mode: 'step-wheel', wheelSpeed: Math.PI / 6, maskSpeed: 0, label: 'STEP ◷' }
        ],
        // ★ Grand Convergence: All 4 patterns active simultaneously!
        [
          { mode: 'manual', wheelSpeed: 0, maskSpeed: 0, label: 'MANUAL' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: 0.22, label: 'AUTO ↻' },
          { mode: 'pendulum-mask', wheelSpeed: 0.10, maskSpeed: 0.55, label: 'SWING ↔' },
          { mode: 'auto-mask', wheelSpeed: 0, maskSpeed: -0.28, label: 'AUTO ↺' }
        ]
      ];
      const lvlObj = this.getCurrentLevel();
      if (lvlObj.phaseAutoModes && lvlObj.phaseAutoModes[0]) {
        this.nodeAutoModes = lvlObj.phaseAutoModes[0].map((m) => ({ ...m }));
      } else {
        this.nodeAutoModes = (patternPresets[this.levelIndex] || patternPresets[0]).map((m) => ({ ...m }));
      }

      // Reset ballast & pressure cleanly to SAFE on frame 1
      this.ballast = [0.52, 0.52];
      this.targetBallastPair = [0.52, 0.52];
      this.ballastLevel = 0.52;
      this.targetBallast = 0.52;
      this.pressure = 0.44;
      this.pressureDisplay = 0.44;
      this.pressureVel = 0;
      this.pressureSurge = 0;
      this.pressureZone = 'safe';
      this.waveExposure = 0;
      this.pressureDriver = 'balanced';
      this.instability = 0;
      this.overloadProgress = 0;
      this.failed = false;
      this.failureAnim = 0;
      this.peakPressurePct = 44;

      // Scramble each active star-wheel & horizon mask distinctly
      const wOffsets = [110, -115, 130, -135, 125];
      const mOffsets = [-38, 42, -45, 40, -40];
      const mult = 1 + Math.min(2.2, this.levelIndex * 0.2);
      this.getActiveNodes().forEach((n, idx) => {
        const goal = this.getTargetWheelAngle(idx);
        n.wheelAngle = goal + (wOffsets[idx] * mult * Math.PI) / 180;
        n.targetWheelAngle = n.wheelAngle;
        n.wheelVel = 0;
        n.maskAngle = (mOffsets[idx] * mult * Math.PI) / 180;
        n.targetMaskAngle = n.maskAngle;
        n.maskVel = 0;
      });

      this.hubAngle = 0;
      this.targetHubAngle = 0;
      this.hubVel = 0;
    }

    resetLevel1Puzzle() {
      this.loadLevel(1);
    }

    // 4 diagonal ballast sight-glass pods nestled in NW, NE, SW, SE bays
    getBallastNozzlePositions() {
      const d = this.nodeOffset * 0.88;
      return [
        { x: this.cx - d, y: this.cy - d, side: 'alpha', chamber: 0, isUpper: true },  // NW (+)
        { x: this.cx - d, y: this.cy + d, side: 'alpha', chamber: 0, isUpper: false }, // SW (−)
        { x: this.cx + d, y: this.cy - d, side: 'beta', chamber: 1, isUpper: true },   // NE (+)
        { x: this.cx + d, y: this.cy + d, side: 'beta', chamber: 1, isUpper: false }   // SE (−)
      ];
    }

    setBallast(val) {
      const clamped = Math.min(0.95, Math.max(0.1, val));
      const delta = clamped - this.targetBallast;
      this.targetBallast = clamped;
      this.targetBallastPair[0] = clamped;
      this.targetBallastPair[1] = clamped;
      if (Math.abs(delta) > 0.005) {
        this.ballastAdjustDir = delta > 0 ? 1 : -1;
        this.ballastAdjustTimer = 0.9;
      }
    }

    adjustChamberBallast(index, delta, particles) {
      if (index !== 0 && index !== 1) return this.targetBallast;
      const next = Math.min(0.95, Math.max(0.1, this.targetBallastPair[index] + delta));
      const actual = next - this.targetBallastPair[index];
      this.targetBallastPair[index] = next;
      this.targetBallast = (this.targetBallastPair[0] + this.targetBallastPair[1]) * 0.5;
      if (Math.abs(actual) > 0.002) {
        this.ballastAdjustDir = actual > 0 ? 1 : -1;
        this.ballastAdjustTimer = 0.95;
        if (actual < 0 && particles) {
          this.getBallastNozzlePositions().forEach((p) => {
            if (p.chamber === index) particles.spawnBubbleBurst(p.x, p.y, 10, 10, 1.2);
          });
          this.pressureSurge = Math.max(0, this.pressureSurge - 0.12);
        } else if (actual > 0) {
          this.pressureSurge = Math.min(0.45, this.pressureSurge + 0.05);
        }
        this.spawnRipple(index);
      }
      return this.targetBallastPair[index];
    }

    equalizeBallast(particles) {
      const avg = (this.targetBallastPair[0] + this.targetBallastPair[1]) * 0.5;
      this.targetBallastPair[0] = avg;
      this.targetBallastPair[1] = avg;
      this.targetBallast = avg;
      this.pressureSurge = Math.max(0, this.pressureSurge - 0.14);
      this.ballastAdjustDir = -1;
      this.ballastAdjustTimer = 0.9;
      if (particles) {
        this.getBallastNozzlePositions().forEach((p) => {
          particles.spawnBubbleBurst(p.x, p.y, 8, 10, 1.1);
        });
      }
      return avg;
    }

    getBallastInfo() {
      const imbalance = Math.abs(this.ballast[0] - this.ballast[1]);
      return {
        alphaPct: Math.round(this.ballast[0] * 100),
        betaPct: Math.round(this.ballast[1] * 100),
        avgPct: Math.round(this.ballastLevel * 100),
        imbalancePct: Math.round(imbalance * 100),
        imbalanced: imbalance > 0.20
      };
    }

    setCoupled(flag) {
      this.coupled = !!flag;
      return this.coupled;
    }

    toggleCoupled() {
      this.coupled = !this.coupled;
      return this.coupled;
    }

    setControlLayer(layer) {
      this.controlLayer = layer === 'mask' ? 'mask' : 'wheel';
      return this.controlLayer;
    }

    setSelectedTarget(target) {
      const valid = this.activeNodeCount === 5 ? ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'hub'] : ['alpha', 'beta', 'gamma', 'delta', 'hub'];
      if (valid.includes(target)) {
        this.selectedTarget = target;
        this.spawnRipple(target);
      }
    }

    cycleSelectedTarget() {
      const order = this.activeNodeCount === 5 ? ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'hub'] : ['alpha', 'beta', 'gamma', 'delta', 'hub'];
      const next = order[(order.indexOf(this.selectedTarget) + 1) % order.length];
      this.setSelectedTarget(next);
      return next;
    }

    triggerVent(particles) {
      this.ventTimer = 1.65;
      this.pressureSurge = Math.max(0, this.pressureSurge - 0.35);
      if (particles) {
        this.getBallastNozzlePositions().forEach((p) => {
          particles.spawnBubbleBurst(p.x, p.y, 12, 10, 1.3);
        });
      }
    }

    triggerFailure() {
      if (this.failed) return;
      this.failed = true;
      this.failureAnim = 0.001;
      this.overloadProgress = 1;
      this.hubVel = 0;
      this.getActiveNodes().forEach((n) => { n.wheelVel = 0; n.maskVel = 0; });
      this.pressureDriver = 'rupture';
      this.spawnRipple('hub');
      this.getActiveNodes().forEach((_, idx) => this.spawnRipple(idx));
    }

    getPressureInfo() {
      const p = Math.max(0, Math.min(1, this.pressureDisplay));
      const zone = this.failed ? 'critical' : p >= 0.80 ? 'critical' : p >= 0.55 ? 'warning' : 'safe';
      return {
        normalized: p,
        pct: Math.round(p * 100),
        atm: Math.round(280 + p * 360),
        zone,
        driver: this.pressureDriver,
        trend: this.pressureTrend,
        fluctuation: this.pressureFluctuation,
        instability: this.instability,
        overload: this.overloadProgress,
        failed: this.failed,
        peakPct: this.peakPressurePct,
        unstable: zone === 'critical'
      };
    }

    spawnRipple(target) {
      let x = this.cx;
      let y = this.cy;
      let startR = this.hubRadius * 0.94;
      let maxR = this.hubRadius * 1.95;
      let rgb = this.coupled ? '56, 240, 226' : '255, 191, 92';

      const idx = typeof target === 'number' ? target : this.nodes.findIndex((n) => n.id === target);
      if (idx >= 0 && this.nodes[idx]) {
        const n = this.nodes[idx];
        x = n.x; y = n.y;
        startR = this.nodeRadius * 0.95;
        maxR = this.nodeRadius * 1.48;
        rgb = n.palette.accentRgb;
        n.activeFlash = 1;
      } else {
        this.hubFlash = 1;
      }
      this.ripples.push({ x, y, r: startR, maxR, rgb, life: 0, maxLife: 0.55 });
      if (this.ripples.length > 22) this.ripples.shift();
    }

    _rotateHubBy(deltaHub, impartVel = 0) {
      this.targetHubAngle += deltaHub;
      if (impartVel !== 0) this.hubVel = impartVel;
      this.hubInteractGlow = 1;
      const nodeDelta = -deltaHub * this.gearRatio;
      this.nodes.forEach((n) => {
        n.targetWheelAngle += nodeDelta;
        n.lastDir = nodeDelta === 0 ? n.lastDir : Math.sign(nodeDelta);
        n.lastLayer = 'wheel';
        n.interactGlow = 0.85;
      });
    }

    nudgeHub(dir) {
      this.selectedTarget = 'hub';
      this._rotateHubBy(dir * (Math.PI / 6), dir * 1.5);
      this.spawnRipple('hub');
    }

    nudgeNode(index, dir, layer) {
      const node = this.nodes[index];
      if (!node) return;
      const useLayer = layer || this.controlLayer;
      this.selectedTarget = node.id;
      const step = dir * (Math.PI / 12);
      this.movesCount++;

      if (useLayer === 'mask') {
        node.targetMaskAngle += step;
        node.maskVel = dir * 1.25;
        node.maskLastDir = Math.sign(dir);
        node.lastLayer = 'mask';
        node.interactGlow = 1;
        this.spawnRipple(index);
        return;
      }

      if (this.coupled) {
        this._rotateHubBy(-step / this.gearRatio, -dir * 1.35);
      } else {
        node.targetWheelAngle += step;
        node.wheelVel = dir * 1.35;
        node.lastDir = Math.sign(dir);
        node.lastLayer = 'wheel';
        node.interactGlow = 1;
        this.targetHubAngle -= step * 0.18;
      }
      this.spawnRipple(index);
    }

    rotateNodeContinuous(index, dir, dt, layer = 'wheel', speedScale = 1) {
      const node = this.nodes[index];
      if (!node || dir === 0) return;
      const speed = 1.65 * speedScale;
      const delta = dir * speed * dt;
      this.selectedTarget = node.id;

      if (layer === 'mask') {
        node.targetMaskAngle += delta;
        node.maskVel = dir * speed * 0.72;
        node.maskLastDir = Math.sign(dir);
        node.lastLayer = 'mask';
        node.interactGlow = 1;
        return;
      }

      if (this.coupled) {
        this._rotateHubBy(-delta / this.gearRatio, (-dir * speed) / this.gearRatio * 0.45);
      } else {
        node.targetWheelAngle += delta;
        node.wheelVel = dir * speed * 0.65;
        node.lastDir = Math.sign(dir);
        node.lastLayer = 'wheel';
        node.interactGlow = 1;
      }
    }

    rotateHubContinuous(dir, dt, speedScale = 1) {
      if (dir === 0) return;
      const speed = 1.85 * speedScale;
      this.selectedTarget = 'hub';
      this._rotateHubBy(dir * speed * dt, dir * speed * 0.52);
    }

    alignAllNodes() {
      this.getActiveNodes().forEach((n, idx) => {
        const goal = this.getTargetWheelAngle(idx);
        const turns = Math.round((n.wheelAngle - goal) / (Math.PI * 2));
        n.targetWheelAngle = goal + turns * Math.PI * 2;
        const mTurns = Math.round(n.maskAngle / (Math.PI * 2));
        n.targetMaskAngle = mTurns * Math.PI * 2;
      });
      this.targetHubAngle = Math.round(this.hubAngle / (Math.PI * 2)) * Math.PI * 2;
    }

    getNodeDeg(index) {
      const n = this.nodes[index];
      if (!n) return 0;
      return normDeg(n.wheelAngle - this.getTargetWheelAngle(index));
    }

    getMaskDeg(index) {
      const n = this.nodes[index];
      return n ? normDeg(n.maskAngle) : 0;
    }

    getSyncDeltaDeg() {
      const active = this.getActiveNodes();
      const sum = active.reduce((acc, n, idx) => acc + shortestAngleDist(n.wheelAngle, this.getTargetWheelAngle(idx)), 0);
      return Math.round(((sum / Math.max(1, active.length)) * 180) / Math.PI);
    }

    getPuzzleStatus() {
      const lvl = this.getCurrentLevel();
      const step = this.getCurrentStep();
      const mGoal = this.getTargetMaskAngle();
      let fracSum = 0;

      const activeNodes = this.getActiveNodes();
      const nodeStates = activeNodes.map((n, idx) => {
        const wErr = shortestAngleDist(n.wheelAngle, this.getTargetWheelAngle(idx));
        const mErr = shortestAngleDist(n.maskAngle, mGoal);
        fracSum += Math.max(0, 1 - (wErr * 0.72 + mErr * 0.28) / Math.PI);
        return {
          id: n.id,
          symbol: n.symbol,
          glyph: n.glyph,
          name: n.constellations[step[n.id]].name,
          wheelAligned: this.nodeWheelAligned[idx],
          maskAligned: this.nodeMaskAligned[idx],
          locked: this.nodeLockState[idx],
          autoMode: this.nodeAutoModes[idx] ? this.nodeAutoModes[idx].mode : 'manual',
          autoLabel: this.nodeAutoModes[idx] ? this.nodeAutoModes[idx].label : 'MANUAL'
        };
      });

      const stepFraction = fracSum / activeNodes.length;
      const overallPct = this.puzzleSolved ? 100 : Math.round(((this.stepIndex + stepFraction) / lvl.steps.length) * 100);

      return {
        levelId: lvl.id,
        levelRoman: lvl.roman,
        levelTitle: lvl.title,
        nodeCount: this.activeNodeCount,
        portalTier: lvl.portalTier,
        portalName: lvl.portalName,
        stepIndex: this.stepIndex,
        totalSteps: lvl.steps.length,
        hasNextLevel: this.levelIndex < LEVELS.length - 1,
        solved: this.puzzleSolved,
        portalProgress: this.portalProgress,
        progressPct: overallPct,
        moves: this.movesCount,
        nodes: nodeStates,
        alpha: nodeStates[0],
        beta: nodeStates[1],
        gamma: nodeStates[2],
        delta: nodeStates[3],
        epsilon: nodeStates[4] || null
      };
    }

    hitTestConstellation(x, y) {
      const cOrbitR = this.nodeRadius * 0.57;
      const hitR = this.nodeRadius * 0.22;
      for (let ni = 0; ni < this.activeNodeCount; ni++) {
        const node = this.nodes[ni];
        for (let ci = 0; ci < node.constellations.length; ci++) {
          const con = node.constellations[ci];
          const wa = con.angle + node.wheelAngle;
          const sx = node.x + Math.cos(wa) * cOrbitR;
          const sy = node.y + Math.sin(wa) * cOrbitR;
          if (Math.hypot(x - sx, y - sy) <= hitR) {
            return { nodeIdx: ni, conIdx: ci, name: con.name, x: sx, y: sy };
          }
        }
      }
      return null;
    }

    pulseSymbol(nodeIdx, conIdx) {
      this.symbolPulse = { node: nodeIdx, conIdx, life: 1.0 };
    }

    hitTest(x, y) {
      if (Math.hypot(x - this.cx, y - this.cy) <= this.hubRadius * 1.05) {
        return { type: 'hub' };
      }
      for (let i = 0; i < this.activeNodeCount; i++) {
        const n = this.nodes[i];
        if (Math.hypot(x - n.x, y - n.y) <= this.nodeRadius * 1.06) {
          return { type: 'node', index: i };
        }
      }
      const pods = this.getBallastNozzlePositions();
      for (let i = 0; i < pods.length; i++) {
        if (Math.hypot(x - pods[i].x, y - pods[i].y) <= this.nodeRadius * 0.26) {
          return { type: 'ballast', index: i };
        }
      }
      return { type: 'none' };
    }

    applyWheelDelta(x, y, deltaY, shiftKey = false) {
      const hit = this.hitTest(x, y);
      if (hit.type === 'none' || hit.type === 'ballast') return null;
      const dir = deltaY > 0 ? 1 : -1;
      const step = dir * (Math.PI / 24);

      if (hit.type === 'hub') {
        this.selectedTarget = 'hub';
        this._rotateHubBy(step * 1.4, dir * 1.5);
        this.spawnRipple('hub');
        return { target: 'hub', layer: 'hub', dir };
      }

      const idx = hit.index;
      const node = this.nodes[idx];
      this.selectedTarget = node.id;
      const useMask = shiftKey ? this.controlLayer === 'wheel' : this.controlLayer === 'mask';
      if (useMask) {
        node.targetMaskAngle += step;
        node.maskVel = dir * 1.1;
        node.maskLastDir = dir;
        node.lastLayer = 'mask';
        node.interactGlow = 1;
      } else if (this.coupled) {
        this._rotateHubBy(-step / this.gearRatio, -dir * 1.1);
      } else {
        node.targetWheelAngle += step;
        node.wheelVel = dir * 1.15;
        node.lastDir = dir;
        node.lastLayer = 'wheel';
        node.interactGlow = 1;
      }
      this.spawnRipple(idx);
      return { target: node.id, layer: useMask ? 'mask' : 'wheel', dir };
    }

    pointerDown(x, y, shiftKey = false) {
      const hit = this.hitTest(x, y);
      if (hit.type === 'hub') {
        this.selectedTarget = 'hub';
        this.spawnRipple('hub');
        this.dragging = { type: 'hub', startX: x, startY: y, moved: false, lastAngle: Math.atan2(y - this.cy, x - this.cx), lastDa: 0 };
        return hit;
      }
      if (hit.type === 'node') {
        const n = this.nodes[hit.index];
        this.selectedTarget = n.id;
        this.spawnRipple(hit.index);
        const dragLayer = shiftKey ? 'mask' : this.controlLayer;
        this.dragging = { type: 'node', index: hit.index, layer: dragLayer, startX: x, startY: y, moved: false, lastAngle: Math.atan2(y - n.y, x - n.x), lastDa: 0 };
        return { ...hit, layer: dragLayer };
      }
      return hit;
    }

    pointerMove(x, y) {
      if (this.dragging) {
        if (Math.hypot(x - this.dragging.startX, y - this.dragging.startY) > 5) this.dragging.moved = true;

        if (this.dragging.type === 'hub') {
          const a = Math.atan2(y - this.cy, x - this.cx);
          let da = a - this.dragging.lastAngle;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          this.dragging.lastAngle = a;
          this.dragging.lastDa = da;
          this._rotateHubBy(da, da * 18);
          this.hoverTarget = { type: 'hub' };
          return { hovering: true, dragging: true, target: 'hub' };
        }

        if (this.dragging.type === 'node') {
          const n = this.nodes[this.dragging.index];
          const a = Math.atan2(y - n.y, x - n.x);
          let da = a - this.dragging.lastAngle;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          this.dragging.lastAngle = a;
          this.dragging.lastDa = da;

          if (this.dragging.layer === 'mask') {
            n.targetMaskAngle += da;
            n.maskVel = Math.max(-5, Math.min(5, da * 22));
            n.maskLastDir = da === 0 ? n.maskLastDir : Math.sign(da);
            n.lastLayer = 'mask';
            n.interactGlow = 1;
          } else if (this.coupled) {
            this._rotateHubBy(-da / this.gearRatio, (-da * 16) / this.gearRatio);
          } else {
            n.targetWheelAngle += da;
            n.wheelVel = Math.max(-5, Math.min(5, da * 22));
            n.lastDir = da === 0 ? n.lastDir : Math.sign(da);
            n.lastLayer = 'wheel';
            n.interactGlow = 1;
          }
          this.hoverTarget = { type: 'node', index: this.dragging.index };
          return { hovering: true, dragging: true, target: n.id, layer: this.dragging.layer };
        }
      }

      const hit = this.hitTest(x, y);
      this.hoverTarget = hit.type === 'none' ? null : hit;
      return { hovering: hit.type !== 'none', dragging: false, target: hit.type };
    }

    pointerUp() {
      const wasClickOnHub = this.dragging && this.dragging.type === 'hub' && !this.dragging.moved;
      if (this.dragging && Math.abs(this.dragging.lastDa) > 0.002) {
        const coast = Math.max(-4.2, Math.min(4.2, this.dragging.lastDa * 20));
        if (this.dragging.type === 'hub') this.hubVel = coast;
        else if (this.dragging.type === 'node') {
          const n = this.nodes[this.dragging.index];
          if (this.dragging.layer === 'mask') n.maskVel = coast;
          else if (this.coupled) this.hubVel = -coast / this.gearRatio;
          else n.wheelVel = coast;
        }
      }
      this.dragging = null;
      return { clickedHub: !!wasClickOnHub };
    }

    update(dt, time, isPlaying, pointer, particles) {
      if (this.failed) {
        this.failureAnim = Math.min(1, this.failureAnim + dt * 0.85);
        this.instability = Math.max(0.25, 1 - this.failureAnim * 0.65);
        return { justAligned: false, justSolved: false, advancedStep: false, newlyLockedNode: null, detentCrossed: null, enteredCritical: false, enteredWarning: false, justFailed: false };
      }

      // Per-chamber ballast & pressure physics
      this.ballast[0] += (this.targetBallastPair[0] - this.ballast[0]) * Math.min(1, dt * 4.2);
      this.ballast[1] += (this.targetBallastPair[1] - this.ballast[1]) * Math.min(1, dt * 4.2);
      this.ballastLevel = (this.ballast[0] + this.ballast[1]) * 0.5;
      this.targetBallast = (this.targetBallastPair[0] + this.targetBallastPair[1]) * 0.5;

      const spinActivity = Math.abs(this.hubVel) + this.nodes.reduce((s, n) => s + Math.abs(n.wheelVel) + Math.abs(n.maskVel) * 0.5, 0);
      const lvlPressureFactor = 1 + Math.min(2, this.levelIndex) * 0.18;
      if (isPlaying && !this.puzzleSolved) {
        this.pressureSurge = Math.min(0.45, this.pressureSurge + Math.max(0, spinActivity - 0.22) * 0.16 * lvlPressureFactor * dt);
      }
      this.pressureSurge = Math.max(0, this.pressureSurge - dt * (this.ventTimer > 0 ? 0.34 : 0.105));
      this.ballastAdjustTimer = Math.max(0, this.ballastAdjustTimer - dt);

      const imbalance = Math.abs(this.ballast[0] - this.ballast[1]);
      const imbalanceStress = imbalance > 0.18 ? (imbalance - 0.18) * 0.35 : 0;
      const trimNorm = Math.max(0, Math.min(1, (this.ballastLevel - 0.1) / 0.85));
      const basePressure = 0.16 + Math.pow(trimNorm, 1.35) * 0.82;
      // Advanced dynamic pressure fluctuation wave (stronger & faster on Levels III, ★, Ω, and ✦ Sanctum!)
      const fluctAmp = this.levelIndex <= 1 ? 0 : this.levelIndex === 2 ? 0.045 : this.levelIndex === 3 ? 0.07 : this.levelIndex === 4 ? 0.095 : 0.12;
      const fluctFreq = 0.85 + this.levelIndex * 0.28;
      this.pressureFluctuation = (isPlaying && !this.puzzleSolved && fluctAmp > 0)
        ? (Math.sin(time * fluctFreq) * 0.7 + Math.sin(time * fluctFreq * 2.13 + 1.1) * 0.3) * fluctAmp
        : 0;
      const wavePressure = !this.puzzleSolved ? this.waveExposure * 0.56 : 0;
      const ventRelief = this.ventTimer > 0 ? -0.26 * Math.min(1, this.ventTimer) : 0;
      const targetPressure = this.puzzleSolved ? 0.34 : Math.max(0.08, Math.min(0.99, basePressure + this.pressureSurge + this.pressureFluctuation + imbalanceStress + wavePressure + ventRelief));
      this.pressure = targetPressure;

      const prevDisp = this.pressureDisplay;
      if (this.waveExposure > 0.28 && !this.puzzleSolved) this.pressureDriver = 'wave';
      else if (this.ventTimer > 0.1) this.pressureDriver = 'venting';
      else if (spinActivity > 0.45 && !this.puzzleSolved) this.pressureDriver = 'rotating';
      else if (this.ballastAdjustTimer > 0.05) this.pressureDriver = this.ballastAdjustDir > 0 ? 'ballast-up' : 'ballast-down';
      else if (imbalance > 0.20 && !this.puzzleSolved) this.pressureDriver = 'imbalanced';
      else if (Math.abs(this.pressureFluctuation) > 0.04) this.pressureDriver = this.pressureFluctuation > 0 ? 'surge-up' : 'surge-down';
      else this.pressureDriver = 'balanced';

      // Smooth damped spring needle (snappier on advanced fluctuation levels!)
      const stiffness = 18 + Math.min(10, this.levelIndex * 2);
      const force = (targetPressure - this.pressureDisplay) * stiffness - this.pressureVel * 6.0;
      this.pressureVel += force * dt;
      this.pressureDisplay = Math.max(0.02, Math.min(1.0, this.pressureDisplay + this.pressureVel * dt));
      const dP = this.pressureDisplay - prevDisp;
      this.pressureTrend = Math.abs(dP) > 0.0008 ? Math.sign(dP) : 0;

      // Check active 4-node or 5-node breach / rupture via exact overload calculation
      const prevZone = this.pressureZone;
      this.pressureZone = this.pressureDisplay >= 0.80 ? 'critical' : this.pressureDisplay >= 0.55 ? 'warning' : 'safe';
      const enteredCritical = isPlaying && this.pressureZone === 'critical' && prevZone !== 'critical';
      const enteredWarning = isPlaying && this.pressureZone === 'warning' && prevZone === 'safe';

      if (isPlaying && !this.puzzleSolved) {
        this.peakPressurePct = Math.max(this.peakPressurePct, Math.round(this.pressureDisplay * 100));
        if (this.pressureZone === 'critical') this.overloadProgress = Math.min(1, this.overloadProgress + dt / 2.2);
        else this.overloadProgress = Math.max(0, this.overloadProgress - dt * 0.65);
      } else if (this.puzzleSolved) {
        this.overloadProgress = Math.max(0, this.overloadProgress - dt * 1.5);
      }

      let justFailed = false;
      if (isPlaying && !this.puzzleSolved && this.overloadProgress >= 1 && !this.failed) {
        this.triggerFailure();
        justFailed = true;
      }

      const targetInstab = this.puzzleSolved ? 0 : this.pressureDisplay >= 0.80 ? Math.min(1, (this.pressureDisplay - 0.78) / 0.20) : this.pressureDisplay >= 0.55 ? ((this.pressureDisplay - 0.55) / 0.25) * 0.22 : 0;
      this.instability += (targetInstab - this.instability) * Math.min(1, dt * 4.5);

      if (isPlaying && !this.puzzleSolved && this.pressureZone === 'critical') {
        this.nodes.forEach((n, idx) => {
          if (!this.nodeLockState[idx]) n.targetWheelAngle += Math.sin(time * (6.2 + idx)) * 0.2 * this.instability * dt;
        });
      }

      // Venting bubble cascade
      if (this.ventTimer > 0) {
        this.ventTimer = Math.max(0, this.ventTimer - dt);
        if (particles && Math.random() < 0.65) {
          const pods = this.getBallastNozzlePositions();
          const p = pods[Math.floor(Math.random() * pods.length)];
          particles.spawnBubbleBurst(p.x, p.y, 2, 8, 1.12);
        }
      }

      // Ambient gentle rotation behind title screen
      if (!isPlaying && !this.dragging) {
        this.targetHubAngle += 0.14 * dt;
        const nAuto = -0.14 * this.gearRatio;
        this.nodes.forEach((n, i) => {
          n.targetWheelAngle += nAuto * dt;
          n.targetMaskAngle += (i % 2 === 0 ? -0.045 : 0.045) * dt;
        });
      }

      // Active gameplay: dynamic per-node AUTO rotation patterns (pause cleanly once locked or solved!)
      if (isPlaying && !this.puzzleSolved && !this.failed) {
        this.autoStepTimer += dt;
        const triggerStep = this.autoStepTimer >= 1.55;
        if (triggerStep) this.autoStepTimer -= 1.55;

        this.getActiveNodes().forEach((n, idx) => {
          if (this.nodeLockState[idx]) return; // locked node holds rock-steady!
          const cfg = this.nodeAutoModes[idx];
          if (!cfg || cfg.mode === 'manual') return;
          const isBeingDragged = this.dragging && this.dragging.type === 'node' && this.dragging.index === idx;

          if (cfg.mode === 'auto-mask') {
            n.targetMaskAngle += cfg.maskSpeed * dt;
            n.maskLastDir = Math.sign(cfg.maskSpeed);
          } else if (cfg.mode === 'auto-wheel') {
            if (!isBeingDragged) {
              n.targetWheelAngle += cfg.wheelSpeed * dt;
              n.lastDir = Math.sign(cfg.wheelSpeed);
            }
          } else if (cfg.mode === 'pendulum-mask') {
            n.targetMaskAngle = Math.sin(time * 0.95 + idx) * (Math.PI * 0.42);
            if (cfg.wheelSpeed !== 0 && !isBeingDragged) n.targetWheelAngle += cfg.wheelSpeed * dt;
            n.maskLastDir = Math.cos(time * 0.95 + idx) >= 0 ? 1 : -1;
          } else if (cfg.mode === 'pendulum-wheel') {
            if (!isBeingDragged) {
              const goal = this.getTargetWheelAngle(idx);
              n.targetWheelAngle = goal + Math.sin(time * 0.85 + idx) * (Math.PI * 0.34);
            }
            if (cfg.maskSpeed !== 0) n.targetMaskAngle += cfg.maskSpeed * dt;
          } else if (cfg.mode === 'step-mask') {
            if (triggerStep) {
              n.targetMaskAngle += cfg.maskSpeed;
              n.maskLastDir = 1;
            }
          } else if (cfg.mode === 'step-wheel') {
            if (triggerStep && !isBeingDragged) {
              n.targetWheelAngle += cfg.wheelSpeed;
              n.lastDir = 1;
            }
          }
        });
      }

      // Flywheel inertia & friction
      let detentCrossed = null;
      if (isPlaying && !this.dragging) {
        const damp = Math.pow(0.065, dt);
        if (Math.abs(this.hubVel) > 0.015) {
          const dHub = this.hubVel * dt;
          this.targetHubAngle += dHub;
          const dNode = -dHub * this.gearRatio;
          this.nodes.forEach((n) => { n.targetWheelAngle += dNode; });
          this.hubVel *= damp;
          if (Math.abs(this.hubVel) <= 0.015) this.hubVel = 0;
        }
        this.getActiveNodes().forEach((n, idx) => {
          if (Math.abs(n.wheelVel) > 0.015) {
            n.targetWheelAngle += n.wheelVel * dt;
            n.wheelVel *= damp;
            if (Math.abs(n.wheelVel) <= 0.015) n.wheelVel = 0;
          }
          if (Math.abs(n.maskVel) > 0.015) {
            n.targetMaskAngle += n.maskVel * dt;
            n.maskVel *= damp;
            if (Math.abs(n.maskVel) <= 0.015) n.maskVel = 0;
          }
          const detent = Math.floor(normAngle(n.wheelAngle) / (Math.PI / 6));
          if (detent !== n.lastDetent) {
            n.lastDetent = detent;
            detentCrossed = idx;
          }
        });
      }

      // Spring smoothing & glow decay
      this.hubAngle += (this.targetHubAngle - this.hubAngle) * Math.min(1, dt * 11.5);
      this.hubFlash = Math.max(0, this.hubFlash - dt * 2.4);
      this.hubInteractGlow = Math.max(0, this.hubInteractGlow - dt * 1.4);
      this.hubHover += ((this.hoverTarget && this.hoverTarget.type === 'hub' ? 1 : 0) - this.hubHover) * Math.min(1, dt * 10);

      this.nodes.forEach((n, idx) => {
        n.wheelAngle += (n.targetWheelAngle - n.wheelAngle) * Math.min(1, dt * 11.5);
        n.maskAngle += (n.targetMaskAngle - n.maskAngle) * Math.min(1, dt * 10);
        n.activeFlash = Math.max(0, n.activeFlash - dt * 2.4);
        n.interactGlow = Math.max(0, n.interactGlow - dt * 1.4);
        const hov = this.hoverTarget && this.hoverTarget.type === 'node' && this.hoverTarget.index === idx ? 1 : 0;
        n.hover += (hov - n.hover) * Math.min(1, dt * 10);
      });

      if (this.symbolPulse.life > 0) this.symbolPulse.life = Math.max(0, this.symbolPulse.life - dt * 1.4);

      // Update ripples & tank bubbles
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.life += dt;
        if (rp.life >= rp.maxLife) { this.ripples.splice(i, 1); continue; }
        const t = rp.life / rp.maxLife;
        rp.currentR = rp.r + (rp.maxR - rp.r) * (1 - Math.pow(1 - t, 3));
        rp.alpha = (1 - t) * 0.72;
      }

      const vb = this.ventTimer > 0 ? 3.2 : 1.0;
      for (let t = 0; t < 4; t++) {
        for (let i = 0; i < this.tankBubbles[t].length; i++) {
          this.tankBubbles[t][i].v += this.tankBubbles[t][i].speed * vb * dt;
          if (this.tankBubbles[t][i].v > 1) this.tankBubbles[t][i].v -= 1;
        }
      }

      // Check coordinated sequence alignment across all active nodes (4 or 5!)
      const activeNodes = this.getActiveNodes();
      const lvl = this.getCurrentLevel();
      const step = this.getCurrentStep();
      const wheelTol = (14 * Math.PI) / 180;
      const maskTol = (38 * Math.PI) / 180;
      let newlyLockedNode = null;

      activeNodes.forEach((n, idx) => {
        const prev = this.nodeLockState[idx];
        const wOk = shortestAngleDist(n.wheelAngle, this.getTargetWheelAngle(idx)) <= wheelTol;
        const mOk = shortestAngleDist(n.maskAngle, 0) <= maskTol;
        this.nodeWheelAligned[idx] = wOk;
        this.nodeMaskAligned[idx] = mOk;
        const lockedNow = isPlaying && (this.puzzleSolved || (wOk && mOk));
        this.nodeLockState[idx] = lockedNow;
        if (lockedNow && !prev && !this.puzzleSolved) {
          newlyLockedNode = idx;
          this.spawnRipple(idx);
        }
      });

      const allLocked = isPlaying && activeNodes.every((_, idx) => this.nodeLockState[idx]);
      let advancedStep = false;
      let justSolved = false;
      if (allLocked && !this.puzzleSolved) {
        activeNodes.forEach((n, idx) => {
          const ci = step[n.id];
          if (!this.completedConstellations[idx].includes(ci)) this.completedConstellations[idx].push(ci);
        });
        if (this.stepIndex < lvl.steps.length - 1) {
          this.stepIndex++;
          advancedStep = true;
          this.pressureSurge = Math.max(0, this.pressureSurge - (lvl.portalTier >= 5 ? 0.22 : 0.18));
          if (lvl.phaseAutoModes && lvl.phaseAutoModes[this.stepIndex]) {
            this.nodeAutoModes = lvl.phaseAutoModes[this.stepIndex].map((m) => ({ ...m }));
          }
          this.nodeLockState = [false, false, false, false, false];
          this.nodeWheelAligned = [false, false, false, false, false];
          this.nodeMaskAligned = [false, false, false, false, false];
          this.spawnRipple('hub');
        } else {
          this.puzzleSolved = true;
          justSolved = true;
          this.alignAllNodes();
          this.hubVel = 0;
          activeNodes.forEach((n) => { n.wheelVel = 0; n.maskVel = 0; });
        }
      }

      this.aligned = isPlaying && this.puzzleSolved;
      const partialPortal = this.puzzleSolved ? 1.0 : (this.stepIndex / lvl.steps.length) * 0.44;
      if (this.portalProgress < partialPortal) {
        this.portalProgress = Math.min(partialPortal, this.portalProgress + dt * (this.puzzleSolved ? 0.72 : 0.45));
      } else if (!this.puzzleSolved && this.stepIndex === 0) {
        this.portalProgress = Math.max(0, this.portalProgress - dt * 1.5);
      }
      if (this.portalProgress > 0.02) {
        for (let i = 0; i < this.portalSparks.length; i++) {
          const sp = this.portalSparks[i];
          sp.y += sp.speed * dt;
          sp.a += dt * (i % 2 === 0 ? 0.85 : -0.72);
          if (sp.y > 1) sp.y -= 1;
        }
      }
      this.alignmentPulse = this.aligned ? Math.min(1, this.alignmentPulse + dt * 2.5) : Math.max(0, this.alignmentPulse - dt * 1.6);

      return { justAligned: justSolved, justSolved, advancedStep, newlyLockedNode, detentCrossed, enteredCritical, enteredWarning, justFailed };
    }

    draw(ctx, time, lightMode, isPlaying = true) {
      const cx = this.cx;
      const cy = this.cy;
      const R = this.nodeRadius;
      const H = this.hubRadius;

      ctx.save();
      if (isPlaying && this.instability > 0.04) {
        const amp = this.failed ? this.instability * 8.5 : this.instability * 4.2;
        ctx.translate((Math.sin(time * 38.4) + Math.cos(time * 53.1) * 0.6) * amp, (Math.cos(time * 43.7) + Math.sin(time * 29.8) * 0.5) * amp);
      }

      // 1. Quad chromatic ambient aura radiating behind all 4 nodes
      this._drawQuadAura(ctx, R, lightMode);

      // 2. Riveted cross-bridge & diagonal stabilizer yoke linking all 4 nodes
      this._drawCrossBridge(ctx, cx, cy, R, H, time);

      // 3. Diagonal ballast sight-glass pods (NW/SW = α/γ chamber, NE/SE = β/δ chamber)
      this._drawBallastPods(ctx, time);

      // 4. All visually distinct rotating star-wheel masks (4 or 5 active!)
      this.getActiveNodes().forEach((n, idx) => this._drawStarWheelNode(ctx, n, idx, R, time));

      // 5. Stationary inward target chevrons & energy pulses connecting every node to Hub
      this._drawBridgeLinks(ctx, time);

      // 6. Central Rotation Mechanism with integrated 3-zone Pressure Gauge
      this._drawCentralHubAndGauge(ctx, cx, cy, H, time, isPlaying);

      // 7. Compact nameplate pills positioned neatly outside each node
      this._drawNodeLabels(ctx, R);

      // 8. Interactive feedback ripples, selection reticle & CW/CCW rotation arcs
      if (isPlaying) this._drawInteractionOverlays(ctx, time);

      ctx.restore();
    }

    _drawQuadAura(ctx, R, lightMode) {
      const mult = (lightMode === 'biolume' ? 1.3 : lightMode === 'flood' ? 1.1 : 0.95) + this.alignmentPulse * 0.35;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      this.getActiveNodes().forEach((n) => {
        const g = ctx.createRadialGradient(n.x, n.y, R * 0.2, n.x, n.y, R * 1.65);
        g.addColorStop(0, `rgba(${n.palette.accentRgb}, ${0.18 * mult})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x, n.y, R * 1.65, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    _drawCrossBridge(ctx, cx, cy, R, H) {
      ctx.save();
      // Diagonal structural ring connecting all active node cradles
      ctx.strokeStyle = 'rgba(138, 110, 62, 0.36)';
      ctx.lineWidth = Math.max(4, R * 0.06);
      ctx.beginPath();
      ctx.arc(cx, cy, this.nodeOffset, 0, Math.PI * 2);
      ctx.stroke();

      if (this.activeNodeCount === 5) {
        const active = this.getActiveNodes();
        ctx.strokeStyle = 'rgba(235, 198, 130, 0.48)';
        ctx.lineWidth = Math.max(6, R * 0.11);
        active.forEach((n) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(72, 232, 226, 0.38)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const pent = [active[2], active[1], active[3], active[4], active[0]];
        pent.forEach((n, k) => (k === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y)));
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Horizontal & vertical cross-beams
      const bw = Math.max(12, R * 0.16);
      const grad = ctx.createLinearGradient(cx - this.nodeOffset, cy - this.nodeOffset, cx + this.nodeOffset, cy + this.nodeOffset);
      grad.addColorStop(0, '#5a3f1f');
      grad.addColorStop(0.5, '#3b5752');
      grad.addColorStop(1, '#26535d');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - this.nodeOffset, cy - bw / 2, this.nodeOffset * 2, bw);
      ctx.fillRect(cx - bw / 2, cy - this.nodeOffset, bw, this.nodeOffset * 2);
      ctx.strokeStyle = 'rgba(235, 198, 130, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(cx - this.nodeOffset, cy - bw / 2, this.nodeOffset * 2, bw);
      ctx.strokeRect(cx - bw / 2, cy - this.nodeOffset, bw, this.nodeOffset * 2);
      ctx.restore();
    }

    _drawBridgeLinks(ctx, time) {
      const H = this.hubRadius;
      const R = this.nodeRadius;
      ctx.save();
      this.getActiveNodes().forEach((n, idx) => {
        const locked = this.nodeLockState[idx];
        const px = n.x + Math.cos(n.bridgeAngle) * (R * 1.07);
        const py = n.y + Math.sin(n.bridgeAngle) * (R * 1.07);
        const hx = this.cx - Math.cos(n.bridgeAngle) * (H * 1.02);
        const hy = this.cy - Math.sin(n.bridgeAngle) * (H * 1.02);

        ctx.strokeStyle = `rgba(${n.palette.accentRgb}, ${locked ? 0.92 : this.coupled ? 0.58 : 0.3})`;
        ctx.lineWidth = locked ? 3.0 : 2.0;
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -time * (locked || this.coupled ? 36 : 12);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.setLineDash([]);

        // Highlight chevron bright gold-white whenever the rotating mask aperture passes over the alignment window!
        const maskOpen = this.nodeMaskAligned[idx];
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(n.bridgeAngle + Math.PI);
        ctx.fillStyle = locked ? '#ffffff' : maskOpen ? '#ffe89a' : n.palette.accent;
        ctx.shadowColor = maskOpen ? '#ffe89a' : n.palette.accent;
        ctx.shadowBlur = locked ? 12 : maskOpen ? 10 : 5;
        ctx.beginPath();
        ctx.moveTo(maskOpen ? 9 : 7, 0);
        ctx.lineTo(-4, maskOpen ? -6 : -5);
        ctx.lineTo(-4, maskOpen ? 6 : 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    }

    _drawStarWheelNode(ctx, node, nodeIdx, R, time) {
      const p = node.palette;
      const lvl = this.getCurrentLevel();
      const step = this.getCurrentStep();
      const activeConIdx = step[node.id];
      const completedSet = this.completedConstellations[nodeIdx] || [];
      const locked = this.nodeLockState[nodeIdx];

      ctx.save();
      ctx.translate(node.x, node.y);

      // Subtle spinning orbit indicator ring on AUTO nodes to visually communicate dynamic motion
      const autoCfg = this.nodeAutoModes[nodeIdx];
      if (autoCfg && autoCfg.mode !== 'manual' && !locked) {
        ctx.save();
        ctx.strokeStyle = `rgba(${p.accentRgb}, ${0.52 + 0.25 * Math.sin(time * 3.5)})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash(autoCfg.mode.startsWith('step') ? [3, 9] : [10, 6]);
        ctx.lineDashOffset = autoCfg.mode.includes('ccw') || autoCfg.wheelSpeed < 0 || autoCfg.maskSpeed < 0 ? time * 30 : -time * 30;
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Meshing toothed rim
      this._drawToothedRim(ctx, R * 0.93, R * 1.045, this.gearTeethNode, node.wheelAngle, p, Math.max(node.hover, locked ? 0.8 : 0));

      ctx.beginPath();
      ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2);
      ctx.fillStyle = p.skyEdge;
      ctx.fill();
      ctx.strokeStyle = locked ? '#ffffff' : p.rimLight;
      ctx.lineWidth = locked ? 2.4 : 1.8;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.895, 0, Math.PI * 2);
      ctx.clip();

      const sky = ctx.createRadialGradient(0, 0, R * 0.08, 0, 0, R * 0.92);
      sky.addColorStop(0, p.skyCore);
      sky.addColorStop(1, '#02060c');
      ctx.fillStyle = sky;
      ctx.fillRect(-R, -R, R * 2, R * 2);

      // Rotating starfield & constellations
      ctx.save();
      ctx.rotate(node.wheelAngle);

      ctx.strokeStyle = `rgba(${p.accentRgb}, 0.14)`;
      ctx.lineWidth = 0.8;
      [0.36, 0.62, 0.82].forEach((f) => {
        ctx.beginPath();
        ctx.arc(0, 0, R * f, 0, Math.PI * 2);
        ctx.stroke();
      });

      node.bgStars.forEach((s) => {
        const tw = 0.55 + 0.45 * Math.sin(time * 2.2 + s.twinkle);
        ctx.fillStyle = `rgba(${p.accentRgb}, ${s.alpha * tw * 0.62})`;
        ctx.beginPath();
        ctx.arc(Math.cos(s.a) * s.d * R, Math.sin(s.a) * s.d * R, s.r * (R / 100), 0, Math.PI * 2);
        ctx.fill();
      });

      // Glowing circuitry arcs linking completed sequence constellations
      const cOrbitR = R * 0.57;
      const cScale = R * 0.21;
      if (completedSet.length >= 2) {
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.48)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        completedSet.forEach((ci, k) => {
          const c = node.constellations[ci];
          const px = Math.cos(c.angle) * cOrbitR;
          const py = Math.sin(c.angle) * cOrbitR;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }

      node.constellations.forEach((con, idx) => {
        const cx = Math.cos(con.angle) * cOrbitR;
        const cy = Math.sin(con.angle) * cOrbitR;
        const isActive = idx === activeConIdx;
        const isDone = completedSet.includes(idx);
        const seqPos = lvl.steps.findIndex((st) => st[node.id] === idx);
        const isPulsed = this.symbolPulse.node === nodeIdx && this.symbolPulse.conIdx === idx && this.symbolPulse.life > 0;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(con.angle + Math.PI / 2);

        if (isActive || isDone || isPulsed) {
          const mg = ctx.createRadialGradient(0, 0, 1, 0, 0, cScale * 1.5);
          mg.addColorStop(0, `rgba(${con.rgb}, ${isDone ? 0.35 : isActive ? 0.32 : 0.44 * this.symbolPulse.life})`);
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(0, 0, cScale * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.strokeStyle = isDone ? '#fff8dc' : isActive ? con.color : `rgba(${con.rgb}, 0.52)`;
        ctx.lineWidth = isActive || isDone ? 1.8 : 1.1;
        if (con.style === 'dashed' && !isActive && !isDone) ctx.setLineDash([2.5, 2.5]);
        ctx.beginPath();
        con.edges.forEach(([a, b]) => {
          ctx.moveTo(con.stars[a][0] * cScale, con.stars[a][1] * cScale);
          ctx.lineTo(con.stars[b][0] * cScale, con.stars[b][1] * cScale);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        con.stars.forEach(([sx, sy], si) => {
          const sr = (si === 0 && (isActive || isDone) ? 2.8 : 1.8) * (R / 100);
          ctx.fillStyle = isDone ? '#ffffff' : con.color;
          ctx.shadowColor = con.color;
          ctx.shadowBlur = isActive || isDone ? 8 : 3;
          ctx.beginPath();
          ctx.arc(sx * cScale, sy * cScale, sr, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.shadowBlur = 0;

        if (seqPos !== -1) {
          const bx = cScale * 0.62;
          const by = -cScale * 0.62;
          ctx.fillStyle = isDone ? '#2fe8be' : isActive ? con.color : 'rgba(8,22,34,0.85)';
          ctx.beginPath();
          ctx.arc(bx, by, 5.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isDone || isActive ? '#051622' : con.color;
          ctx.font = '700 7px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isDone ? '✓' : String(seqPos + 1), bx, by + 0.5);
        }
        ctx.restore();
      });

      // Active target diamond keystone
      const ac = node.constellations[activeConIdx];
      this._drawKeystone(ctx, Math.cos(ac.angle) * R * 0.84, Math.sin(ac.angle) * R * 0.84, Math.max(4.5, R * 0.052), ac.color, locked || this.aligned, time);
      ctx.restore();

      // Rotating horizon mask aperture oriented toward bridgeAngle when maskAngle === 0
      ctx.save();
      ctx.rotate(node.maskAngle + node.bridgeAngle);
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.90, 0, Math.PI * 2);
      ctx.moveTo(R * 0.22 + R * 0.56, 0);
      ctx.ellipse(R * 0.22, 0, R * 0.56, R * 0.44, 0, 0, Math.PI * 2, true);
      ctx.fillStyle = p.maskFill;
      ctx.fill('evenodd');
      ctx.strokeStyle = `rgba(${p.accentRgb}, 0.65)`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(R * 0.22, 0, R * 0.56, R * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.restore(); // end circle clip

      // Node central glyph jewel
      const jR = R * 0.21;
      ctx.fillStyle = '#07141e';
      ctx.beginPath();
      ctx.arc(0, 0, jR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = locked ? '#ffffff' : p.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = p.accentBright;
      ctx.font = `700 ${Math.max(11, Math.round(jR * 0.95))}px Cinzel, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.glyph, 0, 1);

      ctx.restore();
    }

    _drawCentralHubAndGauge(ctx, cx, cy, H, time, isPlaying) {
      const info = this.getPressureInfo();
      const zoneColor = info.zone === 'critical' ? '#ff4e52' : info.zone === 'warning' ? '#ffbe42' : '#2fe8be';
      const zoneRgb = info.zone === 'critical' ? '255, 78, 82' : info.zone === 'warning' ? '255, 190, 66' : '47, 232, 190';
      const pulse = info.zone === 'critical' ? 0.62 + 0.38 * Math.sin(time * 9.0) : 1;

      ctx.save();
      ctx.translate(cx, cy);

      // Hub toothed outer gear (meshes simultaneously with ALL 4 nodes!)
      const hubPal = { rimLight: '#f6d89c', rimMid: '#9d7236', rimDark: '#473018', accentRgb: zoneRgb, accentBright: '#ffffff' };
      this._drawToothedRim(ctx, H * 0.85, H * 1.03, this.gearTeethHub, this.hubAngle, hubPal, Math.max(this.hubHover, this.hubInteractGlow * 0.6));

      // Integrated 3-zone Pressure Gauge dial face
      const face = ctx.createRadialGradient(0, -H * 0.15, 2, 0, 0, H * 0.84);
      face.addColorStop(0, '#0e2836');
      face.addColorStop(1, '#040e16');
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.arc(0, 0, H * 0.82, 0, Math.PI * 2);
      ctx.fill();

      // 240° color-coded pressure arc (SAFE / WARNING / CRITICAL)
      const startA = Math.PI * (150 / 180);
      const totalSpan = Math.PI * (240 / 180);
      const arcR = H * 0.64;
      ctx.lineWidth = Math.max(5, H * 0.115);
      ctx.strokeStyle = info.zone === 'safe' ? '#2fe8be' : 'rgba(47, 232, 190, 0.48)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, startA, startA + totalSpan * 0.55);
      ctx.stroke();

      ctx.strokeStyle = info.zone === 'warning' ? '#ffbe42' : 'rgba(255, 190, 66, 0.48)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, startA + totalSpan * 0.55, startA + totalSpan * 0.80);
      ctx.stroke();

      ctx.strokeStyle = info.zone === 'critical' ? `rgba(255, 78, 82, ${0.85 + 0.15 * pulse})` : 'rgba(255, 78, 82, 0.48)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, startA + totalSpan * 0.80, startA + totalSpan);
      ctx.stroke();

      // Explicit glowing CRITICAL REDLINE tick notch at 80%
      const redA = startA + totalSpan * 0.80;
      ctx.strokeStyle = '#ff6b70';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(redA) * (arcR - H * 0.10), Math.sin(redA) * (arcR - H * 0.10));
      ctx.lineTo(Math.cos(redA) * (arcR + H * 0.11), Math.sin(redA) * (arcR + H * 0.11));
      ctx.stroke();

      // Breach countdown ring around Hub when in CRITICAL
      if (isPlaying && (info.overload > 0.01 || this.failed)) {
        ctx.save();
        ctx.strokeStyle = '#ff3840';
        ctx.lineWidth = 3.8;
        ctx.shadowColor = '#ff3840';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, H * 1.11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * info.overload);
        ctx.stroke();
        ctx.restore();
      }

      // Cracks on failure
      if (this.failed) {
        ctx.strokeStyle = 'rgba(255, 224, 220, 0.85)';
        ctx.lineWidth = 1.4;
        [[[0, 0], [-H * 0.3, -H * 0.36], [-H * 0.65, -H * 0.4]], [[0, 0], [H * 0.35, -H * 0.2], [H * 0.68, -H * 0.36]], [[0, 0], [H * 0.2, H * 0.4], [H * 0.5, H * 0.6]]].forEach((pts) => {
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.stroke();
        });
      }

      // Animated pressure needle
      const tremor = info.zone === 'critical' ? Math.sin(time * 41) * 0.06 : info.zone === 'warning' ? Math.sin(time * 16) * 0.015 : 0;
      const needleA = startA + totalSpan * info.normalized + tremor;
      ctx.save();
      ctx.rotate(needleA);
      ctx.fillStyle = '#fff5dc';
      ctx.shadowColor = zoneColor;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(H * 0.66, 0);
      ctx.lineTo(-H * 0.16, -2.8);
      ctx.lineTo(-H * 0.16, 2.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Hub center jewel
      ctx.fillStyle = zoneColor;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, H * 0.095), 0, Math.PI * 2);
      ctx.fill();

      // Live ATM + status readout inside lower half of hub dial
      ctx.fillStyle = this.failed ? '#ff9e9e' : '#e8f7f8';
      ctx.font = `700 ${Math.max(8, Math.round(H * 0.18))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.failed ? 'ERR' : `${info.atm}`, 0, H * 0.32);

      ctx.fillStyle = zoneColor;
      ctx.font = `700 ${Math.max(6, Math.round(H * 0.115))}px "JetBrains Mono", monospace`;
      const lbl = this.failed ? 'RUPTURE' : info.driver === 'wave' ? 'WAVE +P' : info.zone === 'critical' ? `${((1 - info.overload) * 2.2).toFixed(1)}s` : this.coupled ? 'COUPLED' : info.zone.toUpperCase();
      ctx.fillText(lbl, 0, H * 0.50);

      ctx.restore();
    }

    _drawBallastPods(ctx, time) {
      const pods = this.getBallastNozzlePositions();
      const tankW = Math.max(14, this.nodeRadius * 0.18);
      const tankH = Math.max(30, this.nodeRadius * 0.38);
      const venting = this.ventTimer > 0;

      pods.forEach((pod, idx) => {
        const isAmber = pod.chamber === 0;
        ctx.save();
        ctx.translate(pod.x, pod.y);

        ctx.fillStyle = '#030c14';
        this._roundRect(ctx, -tankW / 2, -tankH / 2, tankW, tankH, 4);
        ctx.fill();

        ctx.save();
        this._roundRect(ctx, -tankW / 2 + 2, -tankH / 2 + 4, tankW - 4, tankH - 8, 3);
        ctx.clip();

        const level = Math.min(0.95, Math.max(0.08, this.ballast[pod.chamber] + Math.sin(time * 0.9 + idx) * 0.03));
        const innerH = tankH - 8;
        const waterTop = tankH / 2 - 4 - level * innerH;
        const grad = ctx.createLinearGradient(0, waterTop, 0, tankH / 2);
        if (venting) {
          grad.addColorStop(0, 'rgba(255, 224, 152, 0.95)');
          grad.addColorStop(1, isAmber ? 'rgba(182, 92, 18, 0.9)' : 'rgba(14, 108, 134, 0.92)');
        } else if (isAmber) {
          grad.addColorStop(0, 'rgba(255, 214, 128, 0.9)');
          grad.addColorStop(1, 'rgba(142, 78, 18, 0.92)');
        } else {
          grad.addColorStop(0, 'rgba(116, 252, 246, 0.9)');
          grad.addColorStop(1, 'rgba(10, 74, 108, 0.92)');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(-tankW / 2, waterTop, tankW, tankH);

        ctx.fillStyle = 'rgba(235, 255, 255, 0.72)';
        this.tankBubbles[idx].forEach((bb) => {
          ctx.beginPath();
          ctx.arc(bb.u * tankW, tankH / 2 - 4 - bb.v * level * innerH, bb.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        ctx.strokeStyle = venting ? '#ffd280' : isAmber ? 'rgba(242, 196, 114, 0.72)' : 'rgba(92, 224, 226, 0.68)';
        ctx.lineWidth = 1.3;
        this._roundRect(ctx, -tankW / 2, -tankH / 2, tankW, tankH, 4);
        ctx.stroke();

        ctx.fillStyle = isAmber ? '#ffd98a' : '#94fff6';
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pod.isUpper ? '+' : '−', 0, pod.isUpper ? -tankH / 2 - 7 : tankH / 2 + 8);
        ctx.restore();
      });
    }

    _drawNodeLabels(ctx, R) {
      const step = this.getCurrentStep();
      this.getActiveNodes().forEach((n, idx) => {
        const locked = this.nodeLockState[idx];
        const cfg = this.nodeAutoModes[idx];
        const modeTag = locked ? '' : cfg && cfg.mode !== 'manual' ? ` · ${cfg.label}` : '';
        const targetName = n.constellations[step[n.id]].name;
        const text = locked ? `✓ ${n.symbol} ${targetName}` : `${n.symbol} ${targetName}${modeTag}`;
        let lx = n.x;
        let ly = n.y;
        if (this.activeNodeCount === 5) {
          const outA = n.orbitAngle !== undefined ? n.orbitAngle : n.bridgeAngle + Math.PI;
          lx = n.x + Math.cos(outA) * (R * 1.28);
          ly = n.y + Math.sin(outA) * (R * 1.28);
        } else {
          if (n.id === 'alpha') { lx = n.x - R * 1.15 - 32; }
          else if (n.id === 'beta') { lx = n.x + R * 1.15 + 32; }
          else if (n.id === 'gamma') { ly = n.y - R * 1.24; }
          else if (n.id === 'delta') { ly = n.y + R * 1.24; }
        }

        ctx.save();
        ctx.font = `600 ${Math.max(8, Math.round(R * 0.09))}px "JetBrains Mono", monospace`;
        const w = ctx.measureText(text).width + 16;
        ctx.fillStyle = 'rgba(3, 13, 22, 0.82)';
        ctx.strokeStyle = locked ? '#ffffff' : `rgba(${n.palette.accentRgb}, 0.65)`;
        ctx.lineWidth = 1.1;
        this._roundRect(ctx, lx - w / 2, ly - 9, w, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = locked ? '#ffffff' : n.palette.accentBright;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, lx, ly + 0.5);
        ctx.restore();
      });
    }

    _drawInteractionOverlays(ctx, time) {
      for (let i = 0; i < this.ripples.length; i++) {
        const rp = this.ripples[i];
        ctx.save();
        ctx.strokeStyle = `rgba(${rp.rgb}, ${rp.alpha})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.currentR || rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      this.getActiveNodes().forEach((n, idx) => {
        const isSel = this.selectedTarget === n.id;
        const show = Math.max(n.hover, n.interactGlow, isSel ? 0.55 : 0);
        if (show <= 0.05) return;
        const R = this.nodeRadius;
        const p = n.palette;

        ctx.save();
        ctx.translate(n.x, n.y);
        if (isSel) {
          const br = R * 1.1;
          ctx.strokeStyle = `rgba(${p.accentRgb}, ${0.55 + 0.35 * Math.sin(time * 4)})`;
          ctx.lineWidth = 1.6;
          [0.25, 0.75, 1.25, 1.75].forEach((f) => {
            ctx.beginPath();
            ctx.arc(0, 0, br, f * Math.PI - 0.14, f * Math.PI + 0.14);
            ctx.stroke();
          });
        }
        const activeLayer = n.interactGlow > 0.1 ? n.lastLayer : this.controlLayer;
        const dir = activeLayer === 'mask' ? n.maskLastDir : n.lastDir;
        if (n.interactGlow > 0.15 && dir !== 0) {
          ctx.strokeStyle = `rgba(${p.accentRgb}, ${0.85 * n.interactGlow})`;
          ctx.lineWidth = 2.8;
          const ba = activeLayer === 'mask' ? n.maskAngle : n.wheelAngle;
          ctx.beginPath();
          ctx.arc(0, 0, R * 0.98, ba - dir * 0.5, ba, dir < 0);
          ctx.stroke();
        }
        // Compact live angle badge
        const wDeg = String(this.getNodeDeg(idx)).padStart(3, '0');
        const mDeg = String(this.getMaskDeg(idx)).padStart(3, '0');
        const txt = `W${wDeg}° M${mDeg}°`;
        const by = n.id === 'gamma' ? R * 1.05 : -R * 1.08;
        ctx.font = '600 7.5px "JetBrains Mono", monospace';
        const bw = ctx.measureText(txt).width + 10;
        ctx.fillStyle = 'rgba(3, 13, 22, 0.85)';
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.55)`;
        this._roundRect(ctx, -bw / 2, by - 7, bw, 14, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.accentBright;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, 0, by + 0.5);
        ctx.restore();
      });
    }

    drawSkyPortal(ctx, width, height, time) {
      if (this.portalProgress <= 0.01) return;
      const p = this.portalProgress;
      const ease = 1 - Math.pow(1 - p, 3);
      const portalX = this.cx;
      const portalY = Math.max(height * 0.12, this.cy - this.nodeOffset - this.nodeRadius * 1.15);
      const rx = Math.min(width * 0.22, this.nodeRadius * 1.65) * ease;
      const ry = Math.max(18, rx * 0.3);
      const tier = this.getCurrentLevel().portalTier;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const shaft = ctx.createLinearGradient(portalX, this.cy, portalX, portalY);
      shaft.addColorStop(0, `rgba(110, 255, 245, ${0.3 * ease})`);
      shaft.addColorStop(1, `rgba(199, 153, 255, ${0.42 * ease})`);
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(portalX - this.hubRadius * 0.6 * ease, this.cy);
      ctx.lineTo(portalX + this.hubRadius * 0.6 * ease, this.cy);
      ctx.lineTo(portalX + rx * 0.72, portalY);
      ctx.lineTo(portalX - rx * 0.72, portalY);
      ctx.closePath();
      ctx.fill();

      // Quad/Quint energy bridges rising from ALL active nodes (4 or 5!) on Tier 2+
      if (tier >= 2) {
        this.getActiveNodes().forEach((n) => {
          ctx.strokeStyle = `rgba(${n.palette.accentRgb}, ${0.56 * ease})`;
          ctx.lineWidth = tier >= 6 ? 3.0 : tier === 3 ? 2.6 : 1.8;
          ctx.setLineDash([8, 10]);
          ctx.lineDashOffset = -time * (tier >= 6 ? 56 : 48);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.quadraticCurveTo(portalX, n.y * 0.4 + portalY * 0.6, portalX, portalY);
          ctx.stroke();
        });
        ctx.setLineDash([]);
      }
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(portalX, portalY, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();
      const sky = ctx.createRadialGradient(portalX, portalY, 2, portalX, portalY, rx);
      sky.addColorStop(0, '#fff9e6');
      sky.addColorStop(0.32, '#5cf8ed');
      sky.addColorStop(0.68, '#2b327a');
      sky.addColorStop(1, '#071026');
      ctx.fillStyle = sky;
      ctx.fillRect(portalX - rx, portalY - ry, rx * 2, ry * 2);
      ctx.restore();

      ctx.save();
      ctx.translate(portalX, portalY);
      ctx.strokeStyle = `rgba(255, 224, 148, ${0.9 * ease})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (tier >= 3) {
        ctx.strokeStyle = `rgba(199, 153, 255, ${0.72 * ease})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 12]);
        ctx.lineDashOffset = time * 32;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.24, ry * 1.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Tier 4/5/6: starburst crown rays (Tier 6 Sovereign Nautilus adds 30 pentachromatic rays!)
      if (tier >= 4) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rayCols = tier >= 6
          ? ['255,207,110', '56,240,226', '199,153,255', '79,245,158', '255,158,199']
          : ['255,207,110', '56,240,226', '199,153,255', '79,245,158'];
        const count = tier >= 6 ? 30 : tier >= 5 ? 24 : 16;
        for (let i = 0; i < count; i++) {
          const a = (i * Math.PI * 2) / count + time * (tier >= 6 ? 0.52 : tier >= 5 ? 0.48 : 0.35);
          ctx.strokeStyle = `rgba(${rayCols[i % rayCols.length]}, ${(tier >= 5 ? 0.56 : 0.46) * ease})`;
          ctx.lineWidth = tier >= 6 ? 2.8 : tier >= 5 ? 2.6 : 2.2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * rx * 1.02, Math.sin(a) * ry * 1.02);
          ctx.lineTo(Math.cos(a) * rx * (tier >= 6 ? 1.82 : tier >= 5 ? 1.72 : 1.55), Math.sin(a) * ry * (tier >= 6 ? 2.55 : tier >= 5 ? 2.4 : 2.15));
          ctx.stroke();
        }
        if (tier >= 5) {
          ctx.strokeStyle = `rgba(255, 240, 184, ${0.82 * ease})`;
          ctx.lineWidth = 2.0;
          ctx.setLineDash([10, 10]);
          ctx.lineDashOffset = -time * 52;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx * 1.38, ry * 1.62, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'lighter';
      this.portalSparks.forEach((sp) => {
        const yPos = (this.cy - portalY) * (1 - sp.y);
        const sx = rx * 0.68 * sp.y * Math.sin(sp.a + sp.y * 4);
        const c = sp.hue === 'gold' ? '255,224,148' : sp.hue === 'violet' ? '199,153,255' : sp.hue === 'emerald' ? '79,245,158' : '56,240,226';
        ctx.fillStyle = `rgba(${c}, ${Math.sin(sp.y * Math.PI) * 0.85 * ease})`;
        ctx.beginPath();
        ctx.arc(sx, yPos, sp.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    drawFailureEffect(ctx, width, height, time) {
      if (!this.failed) return;
      const t = this.failureAnim;
      const pulse = 0.6 + 0.4 * Math.sin(time * 8.0);
      ctx.save();
      const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.14, width * 0.5, height * 0.5, Math.hypot(width, height) * 0.6);
      vig.addColorStop(0, `rgba(255, 58, 62, ${0.12 * pulse * (1 - t * 0.4)})`);
      vig.addColorStop(0.65, `rgba(180, 22, 32, ${0.28 * pulse})`);
      vig.addColorStop(1, `rgba(88, 6, 12, ${0.58 * (0.7 + 0.3 * pulse)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      if (t < 0.95) {
        ctx.globalCompositeOperation = 'lighter';
        const ringR = this.hubRadius + t * Math.max(width, height) * 0.55;
        ctx.strokeStyle = `rgba(255, 92, 86, ${(1 - t) * 0.85})`;
        ctx.lineWidth = 14 * (1 - t * 0.65);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawToothedRim(ctx, rootR, outerR, teeth, angle, p, hover) {
      ctx.save();
      ctx.rotate(angle);
      const step = (Math.PI * 2) / teeth;
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        else ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        ctx.lineTo(Math.cos(a0 + step * 0.18) * outerR, Math.sin(a0 + step * 0.18) * outerR);
        ctx.lineTo(Math.cos(a0 + step * 0.48) * outerR, Math.sin(a0 + step * 0.48) * outerR);
        ctx.lineTo(Math.cos(a0 + step * 0.66) * rootR, Math.sin(a0 + step * 0.66) * rootR);
        ctx.lineTo(Math.cos(a0 + step * 0.9) * rootR, Math.sin(a0 + step * 0.9) * rootR);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(-outerR * 0.25, -outerR * 0.25, rootR * 0.3, 0, 0, outerR);
      grad.addColorStop(0, p.rimLight);
      grad.addColorStop(0.55, p.rimMid);
      grad.addColorStop(1, p.rimDark);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = hover > 0.05 ? p.accentBright : `rgba(${p.accentRgb}, 0.55)`;
      ctx.lineWidth = hover > 0.05 ? 1.7 : 1.0;
      ctx.stroke();
      ctx.restore();
    }

    _drawKeystone(ctx, x, y, size, color, aligned, time) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = aligned ? '#ffffff' : color;
      ctx.shadowColor = color;
      ctx.shadowBlur = aligned ? 12 : 6;
      ctx.globalAlpha = aligned ? 1 : 0.76 + 0.24 * Math.sin(time * 3.8);
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.lineTo(size, 0);
      ctx.lineTo(0, size);
      ctx.lineTo(-size, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  ns.FourNodePlanisphere = FourNodePlanisphere;
  ns.TwoNodePlanisphere = FourNodePlanisphere;
  ns.ChamberBallastPlanisphere = FourNodePlanisphere;
})(window.Nautilus = window.Nautilus || {});
