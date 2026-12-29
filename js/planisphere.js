/* ==========================================================================
   NAUTILUS PLANISPHERE — Functional Two-Node Star-Wheel Planisphere System
   - Node α (Left, Amber/Solar Brass): Rotating star-wheel mask with
     constellation symbols (Orion, Cassiopeia, Leo, Draco, Scorpius, Ursa Major)
   - Node β (Right, Bioluminescent Cyan/Silver): Rotating star-wheel mask with
     constellation symbols (Lyra, Cygnus, Ursa Minor, Aquarius, Pisces, Cetus)
   - Central Rotation Mechanism: Interlocking toothed brass drive-gear hub,
     differential cross-bridge, dual-energy conduits, and clutch coupling
     (Coupled gear-train rotation OR Independent node calibration).
   - Four outer sight-glass ballast pods framing both nodes.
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

  // Three escalating levels with multi-step constellation mask sequences
  const LEVELS = [
    {
      id: 1,
      roman: 'I',
      title: 'MERIDIAN GATE',
      portalTier: 1,
      portalName: 'Luminous Horizon Gate',
      steps: [
        { alpha: 0, beta: 0 } // ORION + LYRA (2 targets)
      ]
    },
    {
      id: 2,
      roman: 'II',
      title: 'TWIN CURRENTS',
      portalTier: 2,
      portalName: 'Dual-Spiral Vortex Gate',
      steps: [
        { alpha: 1, beta: 1 }, // CASSIOPEIA + CYGNUS
        { alpha: 4, beta: 3 }  // SCORPIUS + AQUARIUS (4 targets)
      ]
    },
    {
      id: 3,
      roman: 'III',
      title: 'ABYSSAL ASTROLABE',
      portalTier: 3,
      portalName: 'Astral Crown Super-Gate',
      steps: [
        { alpha: 2, beta: 2 }, // LEO + URSA MIN
        { alpha: 3, beta: 4 }, // DRACO + PISCES
        { alpha: 5, beta: 5 }  // URSA MAJ + CETUS (6 targets)
      ]
    }
  ];

  // Distinct glowing bioluminescent pattern palettes per constellation
  const PATTERN_COLORS_ALPHA = [
    { hex: '#ffcf6e', rgb: '255, 207, 110', style: 'diamond' },
    { hex: '#ff9a76', rgb: '255, 154, 118', style: 'pulse' },
    { hex: '#ffe46b', rgb: '255, 228, 107', style: 'crown' },
    { hex: '#88f5b2', rgb: '136, 245, 178', style: 'dashed' },
    { hex: '#ff7b61', rgb: '255, 123, 97', style: 'spark' },
    { hex: '#fff0b8', rgb: '255, 240, 184', style: 'halo' }
  ];

  const PATTERN_COLORS_BETA = [
    { hex: '#46f7ea', rgb: '70, 247, 234', style: 'diamond' },
    { hex: '#80d4ff', rgb: '128, 212, 255', style: 'pulse' },
    { hex: '#b8fff2', rgb: '184, 255, 242', style: 'crown' },
    { hex: '#45b8ff', rgb: '69, 184, 255', style: 'dashed' },
    { hex: '#c799ff', rgb: '199, 153, 255', style: 'spark' },
    { hex: '#5cf5c2', rgb: '92, 245, 194', style: 'halo' }
  ];

  // Hand-crafted recognizable constellation stick-figures in local normalized coords (-1..1)
  const CONSTELLATIONS_ALPHA = [
    {
      name: 'ORION',
      angle: 0, // sits at 0 rad (facing right toward hub when aligned)
      stars: [
        [-0.36, -0.52], [0.34, -0.46],
        [-0.18, -0.02], [0.0, 0.0], [0.18, 0.03],
        [-0.32, 0.5], [0.35, 0.54]
      ],
      edges: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]
    },
    {
      name: 'CASSIOPEIA',
      angle: Math.PI / 3,
      stars: [[-0.55, -0.25], [-0.24, 0.22], [0.02, -0.08], [0.28, 0.28], [0.56, -0.18]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    {
      name: 'LEO',
      angle: (2 * Math.PI) / 3,
      stars: [
        [-0.48, 0.2], [-0.15, -0.28], [0.18, -0.35], [0.42, -0.18],
        [0.44, 0.08], [0.18, 0.14], [0.08, 0.36], [-0.36, 0.34]
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [1, 5]]
    },
    {
      name: 'DRACO',
      angle: Math.PI,
      stars: [
        [-0.46, 0.34], [-0.16, 0.42], [0.12, 0.2], [0.05, -0.08],
        [0.28, -0.28], [0.48, -0.16], [0.42, -0.44], [0.22, -0.48]
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 4]]
    },
    {
      name: 'SCORPIUS',
      angle: (4 * Math.PI) / 3,
      stars: [
        [-0.46, -0.38], [-0.3, -0.12], [-0.42, 0.1], [-0.1, -0.1],
        [0.14, 0.1], [0.28, 0.34], [0.48, 0.3], [0.46, 0.08]
      ],
      edges: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]]
    },
    {
      name: 'URSA MAJ',
      angle: (5 * Math.PI) / 3,
      stars: [
        [-0.56, -0.2], [-0.32, -0.14], [-0.12, -0.02], [0.08, 0.08],
        [0.44, 0.04], [0.42, 0.34], [0.1, 0.36]
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
    }
  ];

  const CONSTELLATIONS_BETA = [
    {
      name: 'LYRA',
      angle: Math.PI, // sits at π rad (facing left toward hub when aligned)
      stars: [[0.0, -0.48], [-0.18, -0.16], [0.22, -0.08], [-0.14, 0.42], [0.26, 0.46]],
      edges: [[0, 1], [1, 2], [2, 4], [4, 3], [3, 1]]
    },
    {
      name: 'CYGNUS',
      angle: Math.PI + Math.PI / 3,
      stars: [[0.0, -0.52], [0.0, -0.06], [0.0, 0.52], [-0.48, -0.04], [0.48, -0.04]],
      edges: [[0, 1], [1, 2], [3, 1], [1, 4]]
    },
    {
      name: 'URSA MIN',
      angle: Math.PI + (2 * Math.PI) / 3,
      stars: [
        [-0.54, 0.14], [-0.28, 0.08], [-0.04, 0.02], [0.16, -0.08],
        [0.46, -0.16], [0.48, 0.18], [0.18, 0.24]
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]
    },
    {
      name: 'AQUARIUS',
      angle: 0,
      stars: [[-0.5, 0.18], [-0.26, -0.18], [-0.02, 0.16], [0.22, -0.16], [0.48, 0.2]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    {
      name: 'PISCES',
      angle: Math.PI / 3,
      stars: [[-0.44, -0.34], [-0.18, -0.04], [0.04, 0.34], [0.28, 0.0], [0.48, -0.3]],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    {
      name: 'CETUS',
      angle: (2 * Math.PI) / 3,
      stars: [
        [-0.52, 0.06], [-0.28, -0.22], [0.06, -0.26], [0.36, -0.02],
        [0.48, 0.24], [0.14, 0.32], [-0.2, 0.22]
      ],
      edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 6]]
    }
  ];

  // Deterministic starfield generator for each wheel
  function createWheelStars(seed, count) {
    let s = seed >>> 0;
    const rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const stars = [];
    for (let i = 0; i < count; i++) {
      const dist = Math.sqrt(rng()) * 0.72;
      const a = rng() * Math.PI * 2;
      stars.push({
        a,
        d: dist,
        r: 0.7 + rng() * 1.7,
        twinkle: rng() * Math.PI * 2,
        alpha: 0.35 + rng() * 0.65
      });
    }
    return stars;
  }

  class TwoNodePlanisphere {
    constructor() {
      // Geometry updated every frame via setLayout()
      this.cx = 0;
      this.cy = 0;
      this.nodeRadius = 150;
      this.hubRadius = 56;
      this.nodeOffsetX = 212;

      // Two visually distinguishable rotating star-wheel nodes
      this.nodes = [
        {
          id: 'alpha',
          symbol: 'α',
          glyph: '☉',
          title: 'SOLSTICE',
          side: -1,
          x: 0,
          y: 0,
          wheelAngle: 0.42, // starfield + constellations
          targetWheelAngle: 0.42,
          wheelVel: 0,
          maskAngle: -0.22, // slotted rotating horizon mask
          targetMaskAngle: -0.22,
          maskVel: 0,
          lastDir: 0, // -1 CCW, +1 CW
          maskLastDir: 0,
          lastLayer: 'wheel',
          activeFlash: 0,
          interactGlow: 0,
          lastDetent: 0,
          targetAlignAngle: 0, // faces RIGHT toward central hub
          autoSpeed: 0.085,
          maskAutoSpeed: -0.042,
          hover: 0,
          constellations: CONSTELLATIONS_ALPHA,
          bgStars: createWheelStars(1013, 52),
          palette: {
            accent: '#ffbf5c',
            accentBright: '#ffe7b3',
            accentRgb: '255, 191, 92',
            rimLight: '#f3d18d',
            rimMid: '#a67432',
            rimDark: '#4f3314',
            skyCore: '#1c1d28',
            skyEdge: '#070d16',
            maskFill: 'rgba(18, 16, 14, 0.74)'
          }
        },
        {
          id: 'beta',
          symbol: 'β',
          glyph: '☾',
          title: 'ABYSSAL',
          side: 1,
          x: 0,
          y: 0,
          wheelAngle: -0.68,
          targetWheelAngle: -0.68,
          wheelVel: 0,
          maskAngle: 0.28,
          targetMaskAngle: 0.28,
          maskVel: 0,
          lastDir: 0,
          maskLastDir: 0,
          activeFlash: 0,
          interactGlow: 0,
          lastDetent: 0,
          targetAlignAngle: Math.PI, // faces LEFT toward central hub
          autoSpeed: -0.085,
          maskAutoSpeed: 0.048,
          hover: 0,
          constellations: CONSTELLATIONS_BETA,
          bgStars: createWheelStars(4218, 52),
          palette: {
            accent: '#38f0e2',
            accentBright: '#c9fffb',
            accentRgb: '56, 240, 226',
            rimLight: '#9be7eb',
            rimMid: '#2f7f8c',
            rimDark: '#12333b',
            skyCore: '#062638',
            skyEdge: '#020c15',
            maskFill: 'rgba(4, 18, 28, 0.74)'
          }
        }
      ];

      // Central differential drive mechanism
      this.hubAngle = 0;
      this.targetHubAngle = 0;
      this.hubVel = 0;
      this.hubLastDir = 0;
      this.hubHover = 0;
      this.hubFlash = 0;
      this.hubInteractGlow = 0;
      this.coupled = true; // Coupled gear-train links Node α ↔ Hub ↔ Node β
      this.controlLayer = 'wheel'; // 'wheel' | 'mask' for mouse/hub dock controls
      this.selectedTarget = 'alpha'; // 'alpha' | 'hub' | 'beta'
      this.ripples = []; // visual feedback rings spawned on node interaction
      this.gearTeethNode = 28;
      this.gearTeethHub = 16;
      this.gearRatio = this.gearTeethHub / this.gearTeethNode; // exact meshing tooth ratio!

      // Ballast chambers (individual Left α & Right β + synced average) & Central Pressure Gauge physics
      this.ballast = [0.52, 0.52];
      this.targetBallastPair = [0.52, 0.52];
      this.ballastLevel = 0.52;
      this.targetBallast = 0.52;
      this.ballastAdjustTimer = 0;
      this.ballastAdjustDir = 0; // +1 filling, -1 draining
      this.ventTimer = 0;
      this.pressureDriver = 'balanced'; // live cause readout on gauge

      // Central Pressure Gauge (0..1 normalized: <0.55 SAFE, 0.55-0.80 WARNING, >=0.80 CRITICAL)
      this.pressure = 0.44;
      this.pressureDisplay = 0.44;
      this.pressureVel = 0;
      this.pressureSurge = 0;
      this.pressureZone = 'safe';
      this.instability = 0;
      this.prevPressureZone = 'safe';
      // Pressure-management challenge failure state
      this.overloadProgress = 0;
      this.failed = false;
      this.failureAnim = 0;
      this.peakPressurePct = 44;

      // Alignment resonance & Level 1 Puzzle state
      this.aligned = false;
      this.wasAligned = false;
      this.alignmentPulse = 0;
      this.needleAngle = 0;
      this.puzzleSolved = false;
      this.portalProgress = 0; // 0 = closed, 1 = fully open glowing sky portal
      this.portalSparks = [];
      for (let i = 0; i < 42; i++) {
        this.portalSparks.push({
          a: Math.random() * Math.PI * 2,
          r: Math.random(),
          y: Math.random(),
          speed: 0.25 + Math.random() * 0.55,
          size: 1.2 + Math.random() * 2.4,
          hue: Math.random() < 0.45 ? 'gold' : 'cyan'
        });
      }
      this.nodeLockState = [false, false];
      this.nodeWheelAligned = [false, false];
      this.nodeMaskAligned = [false, false];
      this.levelIndex = 0; // 0 = Level I, 1 = Level II, 2 = Level III
      this.stepIndex = 0;
      this.completedConstellations = [[], []]; // completed indices per node
      this.symbolPulse = { node: -1, conIdx: -1, life: 0 };
      this.targetConstellations = ['ORION', 'LYRA'];
      this.movesCount = 0;

      // Interaction state
      this.hoverTarget = null; // null | { type: 'hub' | 'node', index?: 0|1 }
      this.dragging = null; // null | { type: 'hub' | 'node', index?: 0|1, lastAngle: number }

      // Bubbles inside the 4 ballast sight-glass pods
      this.tankBubbles = [];
      for (let t = 0; t < 4; t++) {
        const list = [];
        for (let i = 0; i < 7; i++) {
          list.push({
            u: (Math.random() - 0.5) * 0.62,
            v: Math.random(),
            r: 1.1 + Math.random() * 2.0,
            speed: 0.22 + Math.random() * 0.34
          });
        }
        this.tankBubbles.push(list);
      }
    }

    setLayout(cx, cy, width, height, zoom = 1) {
      this.cx = cx;
      this.cy = cy;

      // Fit both connected star-wheels + ballast pods cleanly inside the center of the viewport
      const maxByWidth = (width * 0.80) / 4.95; // total horizontal span ~ 4.95 * nodeR
      const maxByHeight = (height * 0.56) / 2.25;
      const baseNodeR = Math.max(82, Math.min(182, Math.min(maxByWidth, maxByHeight)));
      this.nodeRadius = baseNodeR * zoom;

      // Hub teeth physically mesh between both nodes!
      this.hubRadius = this.nodeRadius * 0.40;
      // Exact meshing center-to-center distance (pitch radii minus slight tooth overlap)
      this.nodeOffsetX = (this.nodeRadius * 1.01 + this.hubRadius * 0.96);

      // Subtle ballast-difference buoyancy tilt: heavier side dips slightly lower!
      const tilt = (this.ballast[0] - this.ballast[1]) * 18;
      this.nodes[0].x = cx - this.nodeOffsetX;
      this.nodes[0].y = cy + tilt;
      this.nodes[1].x = cx + this.nodeOffsetX;
      this.nodes[1].y = cy - tilt;
    }

    getNodePositions() {
      return {
        alpha: { x: this.nodes[0].x, y: this.nodes[0].y, r: this.nodeRadius },
        beta: { x: this.nodes[1].x, y: this.nodes[1].y, r: this.nodeRadius },
        hub: { x: this.cx, y: this.cy, r: this.hubRadius }
      };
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
          const side = index === 0 ? 'alpha' : 'beta';
          this.getBallastNozzlePositions().forEach((p) => {
            if (p.side === side) particles.spawnBubbleBurst(p.x, p.y, 10, 10, 1.2);
          });
          this.pressureSurge = Math.max(0, this.pressureSurge - 0.12);
        } else if (actual > 0 && particles) {
          this.pressureSurge = Math.min(0.42, this.pressureSurge + 0.05);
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

    triggerVent(particles) {
      this.ventTimer = 1.65;
      this.pressureSurge = Math.max(0, this.pressureSurge - 0.35);
      if (particles) {
        this.getBallastNozzlePositions().forEach((p) => {
          particles.spawnBubbleBurst(p.x, p.y, 14, 12, 1.3);
        });
      }
    }

    triggerFailure() {
      if (this.failed) return;
      this.failed = true;
      this.failureAnim = 0.001;
      this.overloadProgress = 1;
      this.hubVel = 0;
      this.nodes[0].wheelVel = 0;
      this.nodes[0].maskVel = 0;
      this.nodes[1].wheelVel = 0;
      this.nodes[1].maskVel = 0;
      this.pressureDriver = 'rupture';
      this.spawnRipple('hub');
      this.spawnRipple(0);
      this.spawnRipple(1);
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
        instability: this.instability,
        overload: this.overloadProgress,
        failed: this.failed,
        peakPct: this.peakPressurePct,
        unstable: zone === 'critical'
      };
    }

    getBallastNozzlePositions() {
      const pods = [];
      const R = this.nodeRadius * 1.24;
      // Two pods framing the left flank of Node α
      pods.push({ x: this.nodes[0].x + Math.cos(Math.PI * 0.72) * R, y: this.nodes[0].y + Math.sin(Math.PI * 0.72) * R, side: 'alpha' });
      pods.push({ x: this.nodes[0].x + Math.cos(Math.PI * 1.28) * R, y: this.nodes[0].y + Math.sin(Math.PI * 1.28) * R, side: 'alpha' });
      // Two pods framing the right flank of Node β
      pods.push({ x: this.nodes[1].x + Math.cos(Math.PI * 0.28) * R, y: this.nodes[1].y + Math.sin(Math.PI * 0.28) * R, side: 'beta' });
      pods.push({ x: this.nodes[1].x + Math.cos(-Math.PI * 0.28) * R, y: this.nodes[1].y + Math.sin(-Math.PI * 0.28) * R, side: 'beta' });
      return pods;
    }

    _rotateHubBy(deltaHub, impartVel = 0) {
      this.targetHubAngle += deltaHub;
      if (impartVel !== 0) this.hubVel = impartVel;
      this.hubLastDir = deltaHub === 0 ? this.hubLastDir : Math.sign(deltaHub);
      this.hubInteractGlow = 1;
      // Meshing gears rotate in the OPPOSITE direction to the central drive gear
      const nodeDelta = -deltaHub * this.gearRatio;
      this.nodes[0].targetWheelAngle += nodeDelta;
      this.nodes[1].targetWheelAngle += nodeDelta;
      this.nodes[0].lastDir = nodeDelta === 0 ? this.nodes[0].lastDir : Math.sign(nodeDelta);
      this.nodes[1].lastDir = nodeDelta === 0 ? this.nodes[1].lastDir : Math.sign(nodeDelta);
      this.nodes[0].interactGlow = 0.85;
      this.nodes[1].interactGlow = 0.85;
      // Star-wheel masks gently precess relative to starfield for rich optical depth
      this.nodes[0].targetMaskAngle -= nodeDelta * 0.45;
      this.nodes[1].targetMaskAngle += nodeDelta * 0.45;
    }

    setSelectedTarget(target) {
      if (target === 'alpha' || target === 'hub' || target === 'beta') {
        this.selectedTarget = target;
        this.spawnRipple(target);
      }
    }

    cycleSelectedTarget() {
      const order = ['alpha', 'hub', 'beta'];
      const next = order[(order.indexOf(this.selectedTarget) + 1) % order.length];
      this.setSelectedTarget(next);
      return next;
    }

    setControlLayer(layer) {
      this.controlLayer = layer === 'mask' ? 'mask' : 'wheel';
      return this.controlLayer;
    }

    spawnRipple(target) {
      let x = this.cx;
      let y = this.cy;
      let startR = this.hubRadius * 0.92;
      let maxR = this.hubRadius * 1.95;
      let rgb = this.coupled ? '56, 240, 226' : '255, 191, 92';

      if (target === 'alpha' || target === 0) {
        x = this.nodes[0].x;
        y = this.nodes[0].y;
        startR = this.nodeRadius * 0.94;
        maxR = this.nodeRadius * 1.48;
        rgb = this.nodes[0].palette.accentRgb;
        this.nodes[0].activeFlash = 1;
      } else if (target === 'beta' || target === 1) {
        x = this.nodes[1].x;
        y = this.nodes[1].y;
        startR = this.nodeRadius * 0.94;
        maxR = this.nodeRadius * 1.48;
        rgb = this.nodes[1].palette.accentRgb;
        this.nodes[1].activeFlash = 1;
      } else {
        this.hubFlash = 1;
      }

      this.ripples.push({ x, y, r: startR, maxR, rgb, life: 0, maxLife: 0.58 });
      if (this.ripples.length > 18) this.ripples.shift();
    }

    nudgeHub(dir) {
      const step = dir * (Math.PI / 6);
      this.selectedTarget = 'hub';
      this._rotateHubBy(step, dir * 1.65);
      this.spawnRipple('hub');
    }

    nudgeNode(index, dir, layer) {
      const node = this.nodes[index];
      if (!node) return;
      const useLayer = layer || this.controlLayer;
      this.selectedTarget = index === 0 ? 'alpha' : 'beta';
      const step = dir * (Math.PI / 12); // 15° crisp mechanical click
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
        // Driving either node rotates the central gear and twin node in sync
        const hubDelta = -step / this.gearRatio;
        this._rotateHubBy(hubDelta, -dir * 1.4);
      } else {
        node.targetWheelAngle += step;
        node.wheelVel = dir * 1.35;
        node.lastDir = Math.sign(dir);
        node.lastLayer = 'wheel';
        node.interactGlow = 1;
        node.targetMaskAngle -= step * 0.35;
        this.targetHubAngle -= step * 0.25;
      }
      this.spawnRipple(index);
    }

    rotateNodeContinuous(index, dir, dt, layer = 'wheel', speedScale = 1) {
      const node = this.nodes[index];
      if (!node || dir === 0) return;
      const speed = 1.65 * speedScale;
      const delta = dir * speed * dt;
      this.selectedTarget = index === 0 ? 'alpha' : 'beta';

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
        node.targetMaskAngle -= delta * 0.28;
      }
    }

    rotateHubContinuous(dir, dt, speedScale = 1) {
      if (dir === 0) return;
      const speed = 1.85 * speedScale;
      this.selectedTarget = 'hub';
      this._rotateHubBy(dir * speed * dt, dir * speed * 0.52);
    }

    applyWheelDelta(x, y, deltaY, shiftKey = false) {
      const hit = this.hitTest(x, y);
      if (hit.type === 'none' || hit.type === 'ballast') return null;

      const dir = deltaY > 0 ? 1 : -1;
      const step = dir * (Math.PI / 24); // 7.5° silky wheel detent

      if (hit.type === 'hub') {
        this.selectedTarget = 'hub';
        this._rotateHubBy(step * 1.4, dir * 1.5);
        this.spawnRipple('hub');
        return { target: 'hub', layer: 'hub', dir };
      }

      const idx = hit.index;
      const node = this.nodes[idx];
      this.selectedTarget = idx === 0 ? 'alpha' : 'beta';
      const useMask = shiftKey ? this.controlLayer === 'wheel' : this.controlLayer === 'mask';

      if (useMask) {
        node.targetMaskAngle += step;
        node.maskVel = dir * 1.1;
        node.maskLastDir = dir;
        node.lastLayer = 'mask';
        node.interactGlow = 1;
        this.spawnRipple(idx);
        return { target: node.id, layer: 'mask', dir };
      }

      if (this.coupled) {
        this._rotateHubBy(-step / this.gearRatio, -dir * 1.1);
      } else {
        node.targetWheelAngle += step;
        node.wheelVel = dir * 1.15;
        node.lastDir = dir;
        node.interactGlow = 1;
      }
      this.spawnRipple(idx);
      return { target: node.id, layer: 'wheel', dir };
    }

    getMaskDeg(index) {
      const n = this.nodes[index];
      if (!n) return 0;
      return normDeg(n.maskAngle);
    }

    getCurrentLevel() {
      return LEVELS[this.levelIndex] || LEVELS[0];
    }

    getCurrentStep() {
      const lvl = this.getCurrentLevel();
      const idx = Math.min(this.stepIndex, lvl.steps.length - 1);
      return lvl.steps[idx];
    }

    getTargetWheelAngle(nodeIdx) {
      const step = this.getCurrentStep();
      const conIdx = nodeIdx === 0 ? step.alpha : step.beta;
      const node = this.nodes[nodeIdx];
      const bridgeAngle = nodeIdx === 0 ? 0 : Math.PI;
      return bridgeAngle - node.constellations[conIdx].angle;
    }

    getTargetMaskAngle() {
      return 0; // Both horizon masks open straight toward the central bridge at maskAngle = 0
    }

    hitTestConstellation(x, y) {
      const cOrbitR = this.nodeRadius * 0.57;
      const hitR = this.nodeRadius * 0.20;
      for (let ni = 0; ni < this.nodes.length; ni++) {
        const node = this.nodes[ni];
        for (let ci = 0; ci < node.constellations.length; ci++) {
          const con = node.constellations[ci];
          const worldA = con.angle + node.wheelAngle;
          const sx = node.x + Math.cos(worldA) * cOrbitR;
          const sy = node.y + Math.sin(worldA) * cOrbitR;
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

    loadLevel(levelNum = 1) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelNum - 1));
      this.stepIndex = 0;
      this.completedConstellations = [[], []];
      const step = this.getCurrentStep();
      this.targetConstellations = [
        this.nodes[0].constellations[step.alpha].name,
        this.nodes[1].constellations[step.beta].name
      ];

      // Start in Split mode with clear scrambled offsets for the active sequence step
      this.coupled = false;
      this.controlLayer = 'wheel';
      this.selectedTarget = 'alpha';
      this.puzzleSolved = false;
      this.aligned = false;
      this.wasAligned = false;
      this.alignmentPulse = 0;
      this.portalProgress = 0;
      this.ballast = [0.52, 0.52];
      this.targetBallastPair = [0.52, 0.52];
      this.ballastLevel = 0.52;
      this.targetBallast = 0.52;
      this.pressure = 0.44;
      this.pressureDisplay = 0.44;
      this.pressureVel = 0;
      this.pressureZone = 'safe';
      this.instability = 0;
      this.pressureSurge = 0;
      this.pressureDriver = 'balanced';
      this.overloadProgress = 0;
      this.failed = false;
      this.failureAnim = 0;
      this.peakPressurePct = 44;
      this.nodeLockState = [false, false];
      this.nodeWheelAligned = [false, false];
      this.nodeMaskAligned = [false, false];
      this.movesCount = 0;

      // Scramble wheels away from Step 1 targets proportionally to level complexity
      const offsetA = (this.levelIndex === 0 ? 120 : this.levelIndex === 1 ? 150 : 175) * (Math.PI / 180);
      const offsetB = -(this.levelIndex === 0 ? 120 : this.levelIndex === 1 ? 140 : 165) * (Math.PI / 180);
      const aGoal = this.getTargetWheelAngle(0);
      const bGoal = this.getTargetWheelAngle(1);

      this.nodes[0].wheelAngle = aGoal + offsetA;
      this.nodes[0].targetWheelAngle = aGoal + offsetA;
      this.nodes[0].wheelVel = 0;
      this.nodes[0].maskAngle = -Math.PI / 4 - this.levelIndex * 0.28;
      this.nodes[0].targetMaskAngle = this.nodes[0].maskAngle;
      this.nodes[0].maskVel = 0;

      this.nodes[1].wheelAngle = bGoal + offsetB;
      this.nodes[1].targetWheelAngle = bGoal + offsetB;
      this.nodes[1].wheelVel = 0;
      this.nodes[1].maskAngle = Math.PI / 4 + this.levelIndex * 0.28;
      this.nodes[1].targetMaskAngle = this.nodes[1].maskAngle;
      this.nodes[1].maskVel = 0;

      this.hubAngle = 0;
      this.targetHubAngle = 0;
      this.hubVel = 0;
    }

    resetLevel1Puzzle() {
      this.loadLevel(1);
    }

    getPuzzleStatus() {
      const lvl = this.getCurrentLevel();
      const step = this.getCurrentStep();
      const aGoal = this.getTargetWheelAngle(0);
      const bGoal = this.getTargetWheelAngle(1);
      const mGoal = this.getTargetMaskAngle();

      const aWheelErr = shortestAngleDist(this.nodes[0].wheelAngle, aGoal);
      const bWheelErr = shortestAngleDist(this.nodes[1].wheelAngle, bGoal);
      const aMaskErr = shortestAngleDist(this.nodes[0].maskAngle, mGoal);
      const bMaskErr = shortestAngleDist(this.nodes[1].maskAngle, mGoal);

      const alphaPct = Math.max(0, 1 - (aWheelErr * 0.72 + aMaskErr * 0.28) / Math.PI);
      const betaPct = Math.max(0, 1 - (bWheelErr * 0.72 + bMaskErr * 0.28) / Math.PI);
      const stepFraction = (alphaPct + betaPct) * 0.5;
      const overallPct = this.puzzleSolved
        ? 100
        : Math.round(((this.stepIndex + stepFraction) / lvl.steps.length) * 100);

      return {
        levelId: lvl.id,
        levelRoman: lvl.roman,
        levelTitle: lvl.title,
        portalTier: lvl.portalTier,
        portalName: lvl.portalName,
        stepIndex: this.stepIndex,
        totalSteps: lvl.steps.length,
        hasNextLevel: this.levelIndex < LEVELS.length - 1,
        solved: this.puzzleSolved,
        portalProgress: this.portalProgress,
        progressPct: overallPct,
        moves: this.movesCount,
        alpha: {
          name: this.nodes[0].constellations[step.alpha].name,
          wheelAligned: this.nodeWheelAligned[0],
          maskAligned: this.nodeMaskAligned[0],
          locked: this.nodeLockState[0]
        },
        beta: {
          name: this.nodes[1].constellations[step.beta].name,
          wheelAligned: this.nodeWheelAligned[1],
          maskAligned: this.nodeMaskAligned[1],
          locked: this.nodeLockState[1]
        }
      };
    }

    alignAllNodes() {
      this.nodes.forEach((node, idx) => {
        const goal = this.getTargetWheelAngle(idx);
        const currentOffset = node.wheelAngle - goal;
        const turns = Math.round(currentOffset / (Math.PI * 2));
        node.targetWheelAngle = goal + turns * Math.PI * 2;
        const mGoal = this.getTargetMaskAngle();
        const maskTurns = Math.round((node.maskAngle - mGoal) / (Math.PI * 2));
        node.targetMaskAngle = mGoal + maskTurns * Math.PI * 2;
      });
      const hubTurns = Math.round(this.hubAngle / (Math.PI * 2));
      this.targetHubAngle = hubTurns * Math.PI * 2;
    }

    getNodeDeg(index) {
      const n = this.nodes[index];
      if (!n) return 0;
      return normDeg(n.wheelAngle - this.getTargetWheelAngle(index));
    }

    getSyncDeltaDeg() {
      const d0 = shortestAngleDist(this.nodes[0].wheelAngle, this.getTargetWheelAngle(0));
      const d1 = shortestAngleDist(this.nodes[1].wheelAngle, this.getTargetWheelAngle(1));
      return Math.round((((d0 + d1) * 0.5) * 180) / Math.PI);
    }

    hitTest(x, y) {
      const hubDist = Math.hypot(x - this.cx, y - this.cy);
      if (hubDist <= this.hubRadius * 1.08) {
        return { type: 'hub' };
      }
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        const d = Math.hypot(x - n.x, y - n.y);
        if (d <= this.nodeRadius * 1.06) {
          return { type: 'node', index: i };
        }
      }
      const pods = this.getBallastNozzlePositions();
      for (let i = 0; i < pods.length; i++) {
        if (Math.hypot(x - pods[i].x, y - pods[i].y) <= this.nodeRadius * 0.22) {
          return { type: 'ballast', index: i };
        }
      }
      return { type: 'none' };
    }

    pointerDown(x, y, shiftKey = false) {
      const hit = this.hitTest(x, y);
      if (hit.type === 'hub') {
        this.selectedTarget = 'hub';
        this.spawnRipple('hub');
        this.dragging = {
          type: 'hub',
          startX: x,
          startY: y,
          moved: false,
          lastAngle: Math.atan2(y - this.cy, x - this.cx),
          lastDa: 0
        };
        return hit;
      }
      if (hit.type === 'node') {
        const n = this.nodes[hit.index];
        this.selectedTarget = hit.index === 0 ? 'alpha' : 'beta';
        this.spawnRipple(hit.index);
        const dragLayer = shiftKey ? 'mask' : this.controlLayer;
        this.dragging = {
          type: 'node',
          index: hit.index,
          layer: dragLayer,
          startX: x,
          startY: y,
          moved: false,
          lastAngle: Math.atan2(y - n.y, x - n.x),
          lastDa: 0
        };
        return { ...hit, layer: dragLayer };
      }
      return hit;
    }

    pointerMove(x, y) {
      if (this.dragging) {
        const distMoved = Math.hypot(x - this.dragging.startX, y - this.dragging.startY);
        if (distMoved > 5) this.dragging.moved = true;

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
      // Preserve gentle flywheel coast after dragging
      if (this.dragging && Math.abs(this.dragging.lastDa) > 0.002) {
        const coast = Math.max(-4.2, Math.min(4.2, this.dragging.lastDa * 20));
        if (this.dragging.type === 'hub') {
          this.hubVel = coast;
        } else if (this.dragging.type === 'node') {
          const n = this.nodes[this.dragging.index];
          if (this.dragging.layer === 'mask') n.maskVel = coast;
          else if (this.coupled) this.hubVel = -coast / this.gearRatio;
          else n.wheelVel = coast;
        }
      }
      this.dragging = null;
      if (wasClickOnHub) {
        return { clickedHub: true };
      }
      return { clickedHub: false };
    }

    update(dt, time, isPlaying, pointer, particles) {
      // Central Pressure Gauge dynamics & damped spring needle physics
      if (this.failed) {
        this.failureAnim = Math.min(1, this.failureAnim + dt * 0.85);
        this.instability = Math.max(0.25, 1 - this.failureAnim * 0.65);
        return { justAligned: false, justSolved: false, advancedStep: false, newlyLockedNode: null, detentCrossed: null, enteredCritical: false, enteredWarning: false, justFailed: false };
      }

      const spinActivity = Math.abs(this.hubVel) + Math.abs(this.nodes[0].wheelVel) + Math.abs(this.nodes[1].wheelVel)
        + Math.abs(this.nodes[0].maskVel) * 0.6 + Math.abs(this.nodes[1].maskVel) * 0.6;
      const lvlPressureFactor = 1 + this.levelIndex * 0.22;
      if (isPlaying && !this.puzzleSolved) {
        this.pressureSurge = Math.min(0.45, this.pressureSurge + Math.max(0, spinActivity - 0.22) * 0.18 * lvlPressureFactor * dt);
      }
      this.pressureSurge = Math.max(0, this.pressureSurge - dt * (this.ventTimer > 0 ? 0.34 : 0.105));
      this.ballastAdjustTimer = Math.max(0, this.ballastAdjustTimer - dt);

      const imbalance = Math.abs(this.ballast[0] - this.ballast[1]);
      const imbalanceStress = imbalance > 0.18 ? (imbalance - 0.18) * 0.35 : 0;

      const trimNorm = Math.max(0, Math.min(1, (this.ballastLevel - 0.1) / 0.85));
      const basePressure = 0.16 + Math.pow(trimNorm, 1.35) * 0.82;
      const ventRelief = this.ventTimer > 0 ? -0.26 * Math.min(1, this.ventTimer) : 0;
      const targetPressure = this.puzzleSolved
        ? 0.34
        : Math.max(0.08, Math.min(0.99, basePressure + this.pressureSurge + imbalanceStress + ventRelief));
      this.pressure = targetPressure;

      // Determine live causal label explaining Rotation ↔ Ballast ↔ Pressure
      if (this.ventTimer > 0.1) this.pressureDriver = 'venting';
      else if (spinActivity > 0.45 && !this.puzzleSolved) this.pressureDriver = 'rotating';
      else if (this.ballastAdjustTimer > 0.05) this.pressureDriver = this.ballastAdjustDir > 0 ? 'ballast-up' : 'ballast-down';
      else if (imbalance > 0.20 && !this.puzzleSolved) this.pressureDriver = 'imbalanced';
      else this.pressureDriver = 'balanced';

      // Damped harmonic spring gives smooth analog brass-needle motion
      const stiffness = 18;
      const damping = 6.2;
      const force = (targetPressure - this.pressureDisplay) * stiffness - this.pressureVel * damping;
      this.pressureVel += force * dt;
      this.pressureDisplay = Math.max(0.02, Math.min(1.0, this.pressureDisplay + this.pressureVel * dt));

      const prevZone = this.pressureZone;
      this.pressureZone = this.pressureDisplay >= 0.80 ? 'critical' : this.pressureDisplay >= 0.55 ? 'warning' : 'safe';
      const enteredCritical = isPlaying && this.pressureZone === 'critical' && prevZone !== 'critical';
      const enteredWarning = isPlaying && this.pressureZone === 'warning' && prevZone === 'safe';

      // Track peak pressure and CRITICAL overload breach timer (2.2s window to Vent / Drain!)
      if (isPlaying && !this.puzzleSolved) {
        this.peakPressurePct = Math.max(this.peakPressurePct, Math.round(this.pressureDisplay * 100));
        if (this.pressureZone === 'critical') {
          this.overloadProgress = Math.min(1, this.overloadProgress + dt / 2.2);
        } else {
          this.overloadProgress = Math.max(0, this.overloadProgress - dt * 0.65);
        }
      } else if (this.puzzleSolved) {
        this.overloadProgress = Math.max(0, this.overloadProgress - dt * 1.5);
      }

      let justFailed = false;
      if (isPlaying && !this.puzzleSolved && this.overloadProgress >= 1 && !this.failed) {
        this.triggerFailure();
        justFailed = true;
      }

      // Excessive (critical) pressure destabilizes the planisphere!
      const targetInstab = this.puzzleSolved
        ? 0
        : this.pressureDisplay >= 0.80
          ? Math.min(1, (this.pressureDisplay - 0.78) / 0.20)
          : this.pressureDisplay >= 0.55
            ? (this.pressureDisplay - 0.55) / 0.25 * 0.22
            : 0;
      this.instability += (targetInstab - this.instability) * Math.min(1, dt * 4.5);

      if (isPlaying && !this.puzzleSolved && this.pressureZone === 'critical') {
        // Gentle erratic pressure drift nudges unlocked wheels slightly off-axis
        const drift = Math.sin(time * 7.2) * 0.22 * this.instability * dt;
        const drift2 = Math.cos(time * 6.4) * 0.22 * this.instability * dt;
        if (!this.nodeLockState[0]) this.nodes[0].targetWheelAngle += drift;
        if (!this.nodeLockState[1]) this.nodes[1].targetWheelAngle += drift2;
        if (particles && Math.random() < 0.35) {
          const nozzles = this.getBallastNozzlePositions();
          const n = nozzles[Math.floor(Math.random() * nozzles.length)];
          particles.spawnBubbleBurst(n.x, n.y, 1, 8, 1.35);
        }
      }

      // Per-chamber ballast smooth interpolation & subtle differential tilt
      this.ballast[0] += (this.targetBallastPair[0] - this.ballast[0]) * Math.min(1, dt * 4.2);
      this.ballast[1] += (this.targetBallastPair[1] - this.ballast[1]) * Math.min(1, dt * 4.2);
      this.ballastLevel = (this.ballast[0] + this.ballast[1]) * 0.5;
      this.targetBallast = (this.targetBallastPair[0] + this.targetBallastPair[1]) * 0.5;

      if (this.ventTimer > 0) {
        this.ventTimer = Math.max(0, this.ventTimer - dt);
        if (particles && Math.random() < 0.65) {
          const nozzles = this.getBallastNozzlePositions();
          const p = nozzles[Math.floor(Math.random() * nozzles.length)];
          particles.spawnBubbleBurst(p.x, p.y, 2, 9, 1.12);
        }
      }

      // On Title Screen, run a mesmerizing interlocked differential animation
      if (!isPlaying && !this.dragging) {
        const hubAuto = 0.14;
        this.targetHubAngle += hubAuto * dt;
        const nodeAuto = -hubAuto * this.gearRatio;
        this.nodes[0].targetWheelAngle += nodeAuto * dt;
        this.nodes[1].targetWheelAngle += nodeAuto * dt;
        this.nodes[0].targetMaskAngle += this.nodes[0].maskAutoSpeed * dt;
        this.nodes[1].targetMaskAngle += this.nodes[1].maskAutoSpeed * dt;
      }

      // Apply gentle flywheel inertia & friction when released
      let detentCrossed = null;
      if (isPlaying && !this.dragging) {
        const damp = Math.pow(0.065, dt);
        if (Math.abs(this.hubVel) > 0.015) {
          const dHub = this.hubVel * dt;
          this.targetHubAngle += dHub;
          const dNode = -dHub * this.gearRatio;
          this.nodes[0].targetWheelAngle += dNode;
          this.nodes[1].targetWheelAngle += dNode;
          this.hubVel *= damp;
          if (Math.abs(this.hubVel) <= 0.015) this.hubVel = 0;
        }
        this.nodes.forEach((n, idx) => {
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

      // Smooth spring interpolation on gears & masks + glow decays
      this.hubAngle += (this.targetHubAngle - this.hubAngle) * Math.min(1, dt * 11.5);
      this.hubFlash = Math.max(0, this.hubFlash - dt * 2.4);
      this.hubInteractGlow = Math.max(0, this.hubInteractGlow - dt * 1.4);

      this.nodes.forEach((n, idx) => {
        n.wheelAngle += (n.targetWheelAngle - n.wheelAngle) * Math.min(1, dt * 11.5);
        n.maskAngle += (n.targetMaskAngle - n.maskAngle) * Math.min(1, dt * 10);
        n.activeFlash = Math.max(0, n.activeFlash - dt * 2.4);
        n.interactGlow = Math.max(0, n.interactGlow - dt * 1.4);
        const hov = this.hoverTarget && this.hoverTarget.type === 'node' && this.hoverTarget.index === idx ? 1 : 0;
        n.hover += (hov - n.hover) * Math.min(1, dt * 10);
      });

      // Update expanding interaction feedback ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.life += dt;
        if (rp.life >= rp.maxLife) {
          this.ripples.splice(i, 1);
          continue;
        }
        const t = rp.life / rp.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        rp.currentR = rp.r + (rp.maxR - rp.r) * ease;
        rp.alpha = (1 - t) * 0.72;
      }

      const hHov = this.hoverTarget && this.hoverTarget.type === 'hub' ? 1 : 0;
      this.hubHover += (hHov - this.hubHover) * Math.min(1, dt * 10);

      // Update ballast glass micro-bubbles
      const ventBoost = this.ventTimer > 0 ? 3.2 : 1.0;
      for (let t = 0; t < 4; t++) {
        const list = this.tankBubbles[t];
        for (let i = 0; i < list.length; i++) {
          list[i].v += list[i].speed * ventBoost * dt;
          if (list[i].v > 1) list[i].v -= 1;
        }
      }

      // Decay interactive constellation symbol pulse
      if (this.symbolPulse.life > 0) {
        this.symbolPulse.life = Math.max(0, this.symbolPulse.life - dt * 1.4);
      }

      // Multi-stage Constellation Sequence Alignment validation
      const lvl = this.getCurrentLevel();
      const step = this.getCurrentStep();
      const wheelTol = (14 * Math.PI) / 180;
      const maskTol = (38 * Math.PI) / 180;
      const prevLocks = [this.nodeLockState[0], this.nodeLockState[1]];
      let newlyLockedNode = null;
      let advancedStep = false;

      this.nodes.forEach((n, idx) => {
        const goal = this.getTargetWheelAngle(idx);
        const wErr = shortestAngleDist(n.wheelAngle, goal);
        const mErr = shortestAngleDist(n.maskAngle, this.getTargetMaskAngle());
        this.nodeWheelAligned[idx] = wErr <= wheelTol;
        this.nodeMaskAligned[idx] = mErr <= maskTol;
        const lockedNow = isPlaying && (this.puzzleSolved || (this.nodeWheelAligned[idx] && this.nodeMaskAligned[idx]));
        this.nodeLockState[idx] = lockedNow;
        if (lockedNow && !prevLocks[idx] && !this.puzzleSolved) {
          newlyLockedNode = idx;
          this.spawnRipple(idx);
        }
      });

      const bothStepLocked = isPlaying && this.nodeLockState[0] && this.nodeLockState[1];
      let justSolved = false;
      if (bothStepLocked && !this.puzzleSolved) {
        // Record completed constellations for glowing circuitry arcs
        if (!this.completedConstellations[0].includes(step.alpha)) this.completedConstellations[0].push(step.alpha);
        if (!this.completedConstellations[1].includes(step.beta)) this.completedConstellations[1].push(step.beta);

        if (this.stepIndex < lvl.steps.length - 1) {
          // Advance to next constellation sequence step!
          this.stepIndex++;
          advancedStep = true;
          const nextStep = this.getCurrentStep();
          this.targetConstellations = [
            this.nodes[0].constellations[nextStep.alpha].name,
            this.nodes[1].constellations[nextStep.beta].name
          ];
          this.nodeLockState = [false, false];
          this.nodeWheelAligned = [false, false];
          this.nodeMaskAligned = [false, false];
          this.spawnRipple('hub');
        } else {
          // All sequence steps complete — activate full tiered Sky Portal!
          this.puzzleSolved = true;
          justSolved = true;
          this.alignAllNodes();
          this.hubVel = 0;
          this.nodes[0].wheelVel = 0;
          this.nodes[0].maskVel = 0;
          this.nodes[1].wheelVel = 0;
          this.nodes[1].maskVel = 0;
        }
      }

      this.aligned = isPlaying && this.puzzleSolved;

      // Sky portal charges up progressively as sequence steps complete!
      const partialPortal = this.puzzleSolved ? 1.0 : (this.stepIndex / lvl.steps.length) * 0.42;
      if (this.portalProgress < partialPortal) {
        this.portalProgress = Math.min(partialPortal, this.portalProgress + dt * (this.puzzleSolved ? 0.72 : 0.45));
      } else if (!this.puzzleSolved && this.stepIndex === 0) {
        this.portalProgress = Math.max(0, this.portalProgress - dt * 1.5);
      }

      if (this.aligned) {
        this.alignmentPulse = Math.min(1, this.alignmentPulse + dt * 2.5);
      } else if (advancedStep) {
        this.alignmentPulse = 0.75;
      } else {
        this.alignmentPulse = Math.max(0, this.alignmentPulse - dt * 1.6);
      }

      // Animate rising starlight sparks inside the Sky Portal
      if (this.portalProgress > 0.02) {
        for (let i = 0; i < this.portalSparks.length; i++) {
          const sp = this.portalSparks[i];
          sp.y += sp.speed * dt;
          sp.a += dt * (sp.hue === 'gold' ? 0.9 : -0.75);
          if (sp.y > 1) sp.y -= 1;
        }
      }

      const justAligned = this.aligned && !this.wasAligned;
      this.wasAligned = this.aligned;

      // Central indicator needle smoothly follows cursor or sweeps gently
      let desiredNeedle = Math.sin(time * 0.5) * 0.45 - Math.PI / 2;
      if (isPlaying && pointer && pointer.active) {
        desiredNeedle = Math.atan2(pointer.y - this.cy, pointer.x - this.cx);
      }
      let diff = desiredNeedle - this.needleAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.needleAngle += diff * Math.min(1, dt * 6);

      return { justAligned, justSolved, advancedStep, newlyLockedNode, detentCrossed, enteredCritical, enteredWarning, justFailed };
    }

    draw(ctx, time, lightMode, isPlaying = true) {
      const cx = this.cx;
      const cy = this.cy;
      const R = this.nodeRadius;
      const H = this.hubRadius;

      ctx.save();

      // Subtle mechanical vibration when excessive pressure destabilizes the planisphere
      if (isPlaying && this.instability > 0.04) {
        const amp = this.failed ? this.instability * 8.5 : this.instability * 4.2;
        const jx = (Math.sin(time * 38.4) + Math.cos(time * 53.1) * 0.6) * amp;
        const jy = (Math.cos(time * 43.7) + Math.sin(time * 29.8) * 0.5) * amp;
        ctx.translate(jx, jy);
      }

      // 1. Soft dual-color abyssal ambient aura behind the twin star-wheels
      this._drawDualAura(ctx, cx, cy, R, time, lightMode);

      // 2. Horizontal riveted brass cross-bridge yoke linking both nodes & central hub
      this._drawBridgeFrame(ctx, cx, cy, R, H, time);

      // 3. Outer ballast chamber pods framing the left (amber) & right (cyan) flanks
      this._drawBallastPods(ctx, time);

      // 4. Node α (Left — Solstice Amber Star-Wheel) & Node β (Right — Abyssal Cyan Star-Wheel)
      this._drawStarWheelNode(ctx, this.nodes[0], R, time);
      this._drawStarWheelNode(ctx, this.nodes[1], R, time);

      // 5. Central Rotation Mechanism (interlocking toothed drive hub, clutch ring, core needle)
      this._drawCentralMechanism(ctx, cx, cy, H, time);

      // 6. Energy flow pulses linking Node α ↔ Hub ↔ Node β
      this._drawSyncConduits(ctx, time);

      // 7. Distinct nameplate plaques underneath each node (clean, unmistakable identity)
      this._drawNodeLabel(ctx, this.nodes[0], R, time);
      this._drawNodeLabel(ctx, this.nodes[1], R, time);

      // 8. Central Pressure Gauge mounted beneath the Central Rotation Mechanism
      this._drawCentralPressureGauge(ctx, cx, cy, R, H, time, isPlaying);

      // 9. Interactive feedback ripples, selection reticle & CW/CCW rotation indicator arcs
      if (isPlaying) {
        this._drawInteractionOverlays(ctx, time);
      }

      ctx.restore();
    }

    _drawCentralPressureGauge(ctx, cx, cy, R, H, time, isPlaying) {
      const gx = cx;
      const gy = cy + Math.max(H * 2.02, R * 0.84);
      const gr = Math.max(46, Math.min(72, R * 0.39));
      const info = this.getPressureInfo();
      const zoneColor = info.zone === 'critical' ? '#ff4e52' : info.zone === 'warning' ? '#ffbe42' : '#2fe8be';
      const zoneRgb = info.zone === 'critical' ? '255, 78, 82' : info.zone === 'warning' ? '255, 190, 66' : '47, 232, 190';
      const pulse = info.zone === 'critical' ? 0.65 + 0.35 * Math.sin(time * 9.0) : info.zone === 'warning' ? 0.8 + 0.2 * Math.sin(time * 4.2) : 1;

      ctx.save();

      // Connecting brass manifold pipe from central hub down into the pressure gauge
      ctx.strokeStyle = '#5a4224';
      ctx.lineWidth = Math.max(7, gr * 0.14);
      ctx.beginPath();
      ctx.moveTo(cx, cy + H * 0.88);
      ctx.lineTo(gx, gy - gr * 0.85);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${zoneRgb}, ${0.42 * pulse})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + H * 0.9);
      ctx.lineTo(gx, gy - gr * 0.85);
      ctx.stroke();

      ctx.translate(gx, gy);

      // Ambient danger / safe glow halo behind the gauge housing
      const halo = ctx.createRadialGradient(0, 0, gr * 0.55, 0, 0, gr * 1.48);
      halo.addColorStop(0, `rgba(${zoneRgb}, ${0.26 * pulse})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, gr * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing outer alert ring in Critical zone
      if (isPlaying && info.zone === 'critical') {
        ctx.strokeStyle = `rgba(255, 78, 82, ${0.55 * pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, gr * (1.12 + (1 - pulse) * 0.08), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Riveted brass dial housing
      const bezelGrad = ctx.createLinearGradient(-gr, -gr, gr, gr);
      bezelGrad.addColorStop(0, '#f0ce8c');
      bezelGrad.addColorStop(0.5, '#7e5c2c');
      bezelGrad.addColorStop(1, '#362614');
      ctx.fillStyle = bezelGrad;
      ctx.beginPath();
      ctx.arc(0, 0, gr * 1.07, 0, Math.PI * 2);
      ctx.fill();

      // Inner dark glass dial face
      const faceGrad = ctx.createRadialGradient(0, -gr * 0.2, 4, 0, 0, gr * 0.95);
      faceGrad.addColorStop(0, '#0f2836');
      faceGrad.addColorStop(1, '#040e16');
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.arc(0, 0, gr * 0.94, 0, Math.PI * 2);
      ctx.fill();

      // Color-coded arc zones: 150° (bottom-left) to 390° (bottom-right) = 240° sweep
      const startA = Math.PI * (150 / 180);
      const totalSpan = Math.PI * (240 / 180);
      const arcR = gr * 0.74;
      const trackW = Math.max(6.5, gr * 0.13);

      const safeEnd = startA + totalSpan * 0.55;
      const warnEnd = startA + totalSpan * 0.80;
      const fullEnd = startA + totalSpan;

      ctx.lineCap = 'butt';
      ctx.lineWidth = trackW;

      // Dark backing track
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, startA, fullEnd);
      ctx.stroke();

      // SAFE zone (0–55%)
      ctx.strokeStyle = info.zone === 'safe' ? '#2fe8be' : 'rgba(47, 232, 190, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, startA, safeEnd);
      ctx.stroke();

      // WARNING zone (55–80%)
      ctx.strokeStyle = info.zone === 'warning' ? '#ffbe42' : 'rgba(255, 190, 66, 0.52)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, safeEnd, warnEnd);
      ctx.stroke();

      // CRITICAL zone (80–100%)
      ctx.strokeStyle = info.zone === 'critical' ? `rgba(255, 78, 82, ${0.85 + 0.15 * pulse})` : 'rgba(255, 78, 82, 0.52)';
      ctx.beginPath();
      ctx.arc(0, 0, arcR, warnEnd, fullEnd);
      ctx.stroke();

      // Active glowing needle fill sweep up to current pressure
      const valA = startA + totalSpan * info.normalized;
      ctx.save();
      ctx.strokeStyle = zoneColor;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = zoneColor;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, arcR - trackW * 0.72, startA, valA);
      ctx.stroke();
      ctx.restore();

      // Crisp dial graduation ticks
      for (let i = 0; i <= 10; i++) {
        const ta = startA + (i / 10) * totalSpan;
        const innerT = gr * (i % 5 === 0 ? 0.50 : 0.57);
        const outerT = gr * 0.65;
        ctx.strokeStyle = i >= 8 ? '#ff8b8e' : i >= 6 ? '#ffd584' : 'rgba(210, 246, 244, 0.72)';
        ctx.lineWidth = i % 5 === 0 ? 1.6 : 1.0;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ta) * innerT, Math.sin(ta) * innerT);
        ctx.lineTo(Math.cos(ta) * outerT, Math.sin(ta) * outerT);
        ctx.stroke();
      }

      // Micro zone labels inside dial arc
      ctx.font = `700 ${Math.max(6.2, Math.round(gr * 0.12))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#7bf5d8';
      ctx.fillText('SAFE', -gr * 0.34, -gr * 0.04);
      ctx.fillStyle = '#ffd580';
      ctx.fillText('WARN', gr * 0.12, -gr * 0.38);
      ctx.fillStyle = '#ff8b8e';
      ctx.fillText('CRIT', gr * 0.36, -gr * 0.02);

      // Animated pressure needle (with subtle jitter in Warning / stronger tremble in Critical)
      const tremor = info.zone === 'critical'
        ? Math.sin(time * 41) * 0.055 + Math.cos(time * 27) * 0.035
        : info.zone === 'warning'
          ? Math.sin(time * 16) * 0.015
          : 0;
      const needleA = valA + tremor;

      ctx.save();
      ctx.rotate(needleA);
      ctx.shadowColor = zoneColor;
      ctx.shadowBlur = info.zone === 'critical' ? 12 : 5;
      ctx.fillStyle = '#fff5dc';
      ctx.beginPath();
      ctx.moveTo(gr * 0.72, 0);
      ctx.lineTo(-gr * 0.18, -3.2);
      ctx.lineTo(-gr * 0.18, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Center needle boss cap
      ctx.fillStyle = '#2d2316';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(5.5, gr * 0.11), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f0ce8c';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = zoneColor;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2.6, gr * 0.05), 0, Math.PI * 2);
      ctx.fill();

      // Live overload breach countdown arc while in CRITICAL zone
      if (isPlaying && (info.overload > 0.01 || this.failed)) {
        const overSpan = Math.PI * 2 * info.overload;
        ctx.save();
        ctx.strokeStyle = this.failed ? '#ff2e38' : '#ff5258';
        ctx.lineWidth = 4.2;
        ctx.shadowColor = '#ff2e38';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, gr * 1.15, -Math.PI / 2, -Math.PI / 2 + overSpan);
        ctx.stroke();
        ctx.restore();
      }

      // Dial glass fracture cracks when chamber ruptured
      if (this.failed) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 224, 220, 0.85)';
        ctx.lineWidth = 1.6;
        const cracks = [
          [[0, 0], [-gr * 0.28, -gr * 0.34], [-gr * 0.62, -gr * 0.42]],
          [[0, 0], [gr * 0.32, -gr * 0.22], [gr * 0.72, -gr * 0.38]],
          [[0, 0], [gr * 0.24, gr * 0.38], [gr * 0.52, gr * 0.68]],
          [[0, 0], [-gr * 0.35, gr * 0.28], [-gr * 0.68, gr * 0.48]]
        ];
        cracks.forEach((pts) => {
          ctx.beginPath();
          pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
          ctx.stroke();
        });
        ctx.restore();
      }

      // Live numeric readout & zone status badge at bottom of dial
      ctx.fillStyle = this.failed ? '#ff9e9e' : '#e8f7f8';
      ctx.font = `700 ${Math.max(9.5, Math.round(gr * 0.21))}px "JetBrains Mono", monospace`;
      ctx.fillText(this.failed ? 'ERR' : `${info.atm}`, 0, gr * 0.34);

      ctx.fillStyle = 'rgba(186, 224, 232, 0.72)';
      ctx.font = `500 ${Math.max(6, Math.round(gr * 0.115))}px "JetBrains Mono", monospace`;
      ctx.fillText(this.failed ? 'OVER' : 'ATM', 0, gr * 0.51);

      const badgeText = this.failed
        ? '⚠ RUPTURE'
        : info.zone === 'critical'
          ? `⚠ BREACH ${Math.max(0.1, (1 - info.overload) * 2.2).toFixed(1)}s`
          : info.zone === 'warning'
            ? 'WARNING'
            : 'SAFE';
      ctx.font = `700 ${Math.max(7.2, Math.round(gr * 0.135))}px "JetBrains Mono", monospace`;
      const bw = ctx.measureText(badgeText).width + 14;
      const by = gr * 0.78;
      ctx.fillStyle = 'rgba(4, 15, 24, 0.88)';
      ctx.strokeStyle = zoneColor;
      ctx.lineWidth = 1.2;
      this._roundRect(ctx, -bw / 2, by - 8, bw, 16, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = zoneColor;
      ctx.fillText(badgeText, 0, by + 0.5);

      // Live causal relationship chip explaining Rotation ↔ Ballast ↔ Pressure
      const driverLabels = {
        rotating: { text: 'ROTATING  +P ▲', color: '#ffd580' },
        venting: { text: 'VENTING  −P ▼', color: '#7bf5d8' },
        'ballast-up': { text: 'BALLAST +P ▲', color: '#ffd580' },
        'ballast-down': { text: 'BALLAST −P ▼', color: '#7bf5d8' },
        imbalanced: { text: 'α/β IMBALANCED', color: '#ff9c8a' },
        rupture: { text: 'CHAMBER FAILED', color: '#ff6e72' },
        balanced: { text: 'SYSTEM BALANCED', color: 'rgba(166, 224, 232, 0.72)' }
      };
      const drv = driverLabels[info.driver] || driverLabels.balanced;
      ctx.fillStyle = drv.color;
      ctx.font = `600 ${Math.max(6.2, Math.round(gr * 0.112))}px "JetBrains Mono", monospace`;
      ctx.fillText(drv.text, 0, by + 17);

      ctx.restore();
    }

    drawFailureEffect(ctx, width, height, time) {
      if (!this.failed) return;
      const t = this.failureAnim;
      const pulse = 0.6 + 0.4 * Math.sin(time * 8.0);

      // Red emergency vignette strobe wash
      ctx.save();
      const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.14, width * 0.5, height * 0.5, Math.hypot(width, height) * 0.6);
      vig.addColorStop(0, `rgba(255, 58, 62, ${0.12 * pulse * (1 - t * 0.4)})`);
      vig.addColorStop(0.65, `rgba(180, 22, 32, ${0.28 * pulse})`);
      vig.addColorStop(1, `rgba(88, 6, 12, ${0.58 * (0.7 + 0.3 * pulse)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // Expanding crimson rupture shockwave from the Central Pressure Gauge / Hub
      if (t < 0.95) {
        ctx.globalCompositeOperation = 'lighter';
        const ringR = this.hubRadius + t * Math.max(width, height) * 0.55;
        const ringAlpha = Math.max(0, (1 - t) * 0.85);
        ctx.strokeStyle = `rgba(255, 92, 86, ${ringAlpha})`;
        ctx.lineWidth = 14 * (1 - t * 0.65);
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 212, 168, ${ringAlpha * 0.9})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.cx, this.cy, ringR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawSkyPortal(ctx, width, height, time) {
      if (this.portalProgress <= 0.01) return;
      const p = this.portalProgress;
      const ease = 1 - Math.pow(1 - p, 3);

      const portalX = this.cx;
      const portalY = Math.max(height * 0.145, this.cy - this.nodeRadius * 1.55);
      const rx = Math.min(width * 0.24, this.nodeRadius * 1.38) * ease;
      const ry = Math.max(24, rx * 0.36);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Vertical radiant ascension pillar from Central Drive Hub straight up into the Sky Portal
      const beamHalfW = Math.max(18, this.hubRadius * 0.85) * ease;
      const beamGrad = ctx.createLinearGradient(portalX, this.cy, portalX, portalY);
      beamGrad.addColorStop(0, `rgba(110, 255, 245, ${0.42 * ease})`);
      beamGrad.addColorStop(0.5, `rgba(255, 232, 168, ${0.28 * ease})`);
      beamGrad.addColorStop(1, `rgba(148, 255, 250, ${0.52 * ease})`);
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(portalX - beamHalfW * 0.55, this.cy);
      ctx.lineTo(portalX + beamHalfW * 0.55, this.cy);
      ctx.lineTo(portalX + rx * 0.72, portalY);
      ctx.lineTo(portalX - rx * 0.72, portalY);
      ctx.closePath();
      ctx.fill();

      // Secondary luminous upward light shaft shooting toward the ocean surface
      const upperShaft = ctx.createLinearGradient(portalX, portalY, portalX, -20);
      upperShaft.addColorStop(0, `rgba(170, 255, 250, ${0.56 * ease})`);
      upperShaft.addColorStop(0.55, `rgba(92, 214, 242, ${0.22 * ease})`);
      upperShaft.addColorStop(1, 'rgba(60, 180, 220, 0)');
      ctx.fillStyle = upperShaft;
      ctx.beginPath();
      ctx.moveTo(portalX - rx * 0.86, portalY);
      ctx.lineTo(portalX + rx * 0.86, portalY);
      ctx.lineTo(portalX + rx * 1.45, -20);
      ctx.lineTo(portalX - rx * 1.45, -20);
      ctx.closePath();
      ctx.fill();

      // 2. Massive ambient portal halo glow
      const halo = ctx.createRadialGradient(portalX, portalY, rx * 0.08, portalX, portalY, rx * 1.85);
      halo.addColorStop(0, `rgba(255, 248, 214, ${0.68 * ease})`);
      halo.addColorStop(0.28, `rgba(92, 248, 236, ${0.42 * ease})`);
      halo.addColorStop(0.62, `rgba(38, 168, 214, ${0.18 * ease})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(portalX, portalY, rx * 1.85, ry * 2.6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 3. Portal Aperture revealing the starry night sky inside
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(portalX, portalY, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();

      const skyGrad = ctx.createRadialGradient(portalX, portalY, 4, portalX, portalY, rx);
      skyGrad.addColorStop(0, '#fff9e6');
      skyGrad.addColorStop(0.26, '#5cf8ed');
      skyGrad.addColorStop(0.62, '#114d7c');
      skyGrad.addColorStop(1, '#071a38');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(portalX - rx, portalY - ry, rx * 2, ry * 2);

      // Swirling starry constellation rings inside the open sky gate
      for (let i = 0; i < 32; i++) {
        const sp = this.portalSparks[i];
        const sx = portalX + Math.cos(sp.a + time * 0.5) * (rx * 0.88 * sp.r);
        const sy = portalY + Math.sin(sp.a + time * 0.5) * (ry * 0.85 * sp.r);
        ctx.fillStyle = sp.hue === 'gold' ? 'rgba(255, 244, 198, 0.92)' : 'rgba(200, 255, 252, 0.92)';
        ctx.beginPath();
        ctx.arc(sx, sy, sp.size * ease, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Concentric golden & cyan rotating rune rings framing the portal lip (escalates with Tier 1 / 2 / 3!)
      const tier = this.getCurrentLevel().portalTier;

      // Tier 2 & 3: Twin curved astral energy bridges connecting Node α (amber) & Node β (cyan) up into the portal!
      if (tier >= 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const n0 = this.nodes[0];
        const n1 = this.nodes[1];

        ctx.strokeStyle = `rgba(255, 204, 112, ${0.58 * ease})`;
        ctx.lineWidth = tier === 3 ? 3.8 : 2.6;
        ctx.setLineDash([10, 12]);
        ctx.lineDashOffset = -time * 52;
        ctx.beginPath();
        ctx.moveTo(n0.x, n0.y - this.nodeRadius * 0.85);
        ctx.quadraticCurveTo(n0.x + (portalX - n0.x) * 0.25, portalY + 25, portalX - rx * 0.72, portalY);
        ctx.stroke();

        ctx.strokeStyle = `rgba(72, 248, 236, ${0.62 * ease})`;
        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y - this.nodeRadius * 0.85);
        ctx.quadraticCurveTo(n1.x + (portalX - n1.x) * 0.25, portalY + 25, portalX + rx * 0.72, portalY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(portalX, portalY);
      ctx.strokeStyle = `rgba(255, 224, 148, ${0.88 * ease})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(110, 255, 246, ${0.78 * ease})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -time * 42;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.12, ry * 1.24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Tier 2+: counter-rotating outer spiral ring
      if (tier >= 2) {
        ctx.strokeStyle = `rgba(255, 196, 108, ${0.72 * ease})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 14]);
        ctx.lineDashOffset = time * 36;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.26, ry * 1.48, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Tier 3: Astral Crown radiating starburst prism rays
      if (tier >= 3) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI * 2) / 12 + time * 0.28;
          ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 224, 140, ${0.38 * ease})` : `rgba(120, 255, 248, ${0.38 * ease})`;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * rx * 1.02, Math.sin(a) * ry * 1.02);
          ctx.lineTo(Math.cos(a) * rx * 1.56, Math.sin(a) * ry * 2.05);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Orbiting starlight nodes ascending from the central hub to the portal
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.portalSparks.length; i++) {
        const sp = this.portalSparks[i];
        const yPos = (this.cy - portalY) * (1 - sp.y);
        const spreadX = (beamHalfW * 0.5 + rx * 0.72 * sp.y) * Math.sin(sp.a + sp.y * 4);
        const alpha = Math.sin(sp.y * Math.PI) * 0.9 * ease;
        ctx.fillStyle = sp.hue === 'gold'
          ? `rgba(255, 228, 152, ${alpha})`
          : `rgba(110, 255, 248, ${alpha})`;
        ctx.beginPath();
        ctx.arc(spreadX, yPos, sp.size * (0.7 + sp.y * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawInteractionOverlays(ctx, time) {
      // Expanding feedback ripple rings on interaction
      for (let i = 0; i < this.ripples.length; i++) {
        const rp = this.ripples[i];
        ctx.save();
        ctx.strokeStyle = `rgba(${rp.rgb}, ${rp.alpha})`;
        ctx.lineWidth = 2.6 * (rp.alpha + 0.3);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.currentR || rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Per-node rotation indicator arcs, selection brackets & live degree badge
      this.nodes.forEach((node) => {
        const R = this.nodeRadius;
        const p = node.palette;
        const isSelected = this.selectedTarget === node.id;
        const activeAmt = Math.max(node.hover, node.interactGlow, node.activeFlash * 0.9);
        const showAmt = Math.max(activeAmt, isSelected ? 0.52 : 0);
        if (showAmt <= 0.04) return;

        ctx.save();
        ctx.translate(node.x, node.y);

        // Live rotation velocity ribbon sweeping along outer rim
        const activeLayer = node.interactGlow > 0.1 ? node.lastLayer : this.controlLayer;
        const vel = Math.abs(activeLayer === 'mask' ? node.targetMaskAngle - node.maskAngle : node.targetWheelAngle - node.wheelAngle) + node.interactGlow * 0.04;
        const dir = activeLayer === 'mask' ? node.maskLastDir : node.lastDir;

        // Curved CW/CCW directional arrow arcs at top-left & top-right of the node
        const arcR = R * 1.125;
        const drawArcArrow = (startAng, endAng, arrowDir, highlight) => {
          ctx.save();
          ctx.strokeStyle = `rgba(${p.accentRgb}, ${highlight ? 0.92 : 0.28 * showAmt})`;
          ctx.lineWidth = highlight ? 2.6 : 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, arcR, startAng, endAng, arrowDir < 0);
          ctx.stroke();

          // Arrowhead at endAng
          const ax = Math.cos(endAng) * arcR;
          const ay = Math.sin(endAng) * arcR;
          const tang = endAng + (arrowDir > 0 ? Math.PI / 2 : -Math.PI / 2);
          ctx.fillStyle = `rgba(${p.accentRgb}, ${highlight ? 1 : 0.36 * showAmt})`;
          ctx.beginPath();
          ctx.moveTo(ax + Math.cos(tang) * 6, ay + Math.sin(tang) * 6);
          ctx.lineTo(ax + Math.cos(tang + 2.4) * 5.5, ay + Math.sin(tang + 2.4) * 5.5);
          ctx.lineTo(ax + Math.cos(tang - 2.4) * 5.5, ay + Math.sin(tang - 2.4) * 5.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };

        const cwLit = node.interactGlow > 0.15 && dir > 0;
        const ccwLit = node.interactGlow > 0.15 && dir < 0;
        // Upper-left arc indicates CCW (anticlockwise), upper-right indicates CW (clockwise)
        drawArcArrow(-Math.PI * 0.62, -Math.PI * 0.84, -1, ccwLit);
        drawArcArrow(-Math.PI * 0.38, -Math.PI * 0.16, 1, cwLit);

        // Glowing sweeping speed arc while moving
        if (vel > 0.015 && dir !== 0) {
          const span = Math.min(1.15, 0.24 + vel * 2.2) * dir;
          const baseA = activeLayer === 'mask' ? node.maskAngle : node.wheelAngle;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(${p.accentRgb}, ${Math.min(0.85, 0.28 + node.interactGlow * 0.55)})`;
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, R * 0.96, baseA - span, baseA, dir < 0);
          ctx.stroke();
          ctx.restore();
        }

        // Crisp 4-corner selection reticle brackets for keyboard focus
        if (isSelected) {
          const br = R * 1.09;
          const pulse = 0.65 + 0.35 * Math.sin(time * 4.2);
          ctx.strokeStyle = `rgba(${p.accentRgb}, ${0.52 * pulse})`;
          ctx.lineWidth = 1.6;
          [0.25, 0.75, 1.25, 1.75].forEach((f) => {
            const a = f * Math.PI;
            ctx.beginPath();
            ctx.arc(0, 0, br, a - 0.11, a + 0.11);
            ctx.stroke();
          });
        }

        // Floating live angle & direction badge above the node
        const badgeY = -R * 1.23;
        const nIdx = node.id === 'alpha' ? 0 : 1;
        const wDeg = String(normDeg(node.wheelAngle - this.getTargetWheelAngle(nIdx))).padStart(3, '0');
        const mDeg = String(normDeg(node.maskAngle)).padStart(3, '0');
        const dirGlyph = node.interactGlow > 0.12 ? (dir >= 0 ? ' ↻' : ' ↺') : '';
        const text = `W ${wDeg}°  ·  M ${mDeg}°${dirGlyph}`;

        ctx.font = `600 ${Math.max(8.5, Math.round(R * 0.062))}px "JetBrains Mono", monospace`;
        const bw = ctx.measureText(text).width + 18;
        const bh = 20;
        ctx.globalAlpha = Math.min(1, showAmt * 1.25);
        ctx.fillStyle = 'rgba(3, 13, 22, 0.84)';
        ctx.strokeStyle = `rgba(${p.accentRgb}, ${0.55 + node.interactGlow * 0.4})`;
        ctx.lineWidth = 1.1;
        this._roundRect(ctx, -bw / 2, badgeY - bh / 2, bw, bh, bh / 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = p.accentBright;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 0, badgeY + 0.5);

        ctx.restore();
      });

      // Central Hub selection bracket & directional indicator arc
      const hActive = Math.max(this.hubHover, this.hubInteractGlow, this.selectedTarget === 'hub' ? 0.55 : 0);
      if (hActive > 0.05) {
        const H = this.hubRadius;
        const rgb = this.coupled ? '56, 240, 226' : '255, 191, 92';
        ctx.save();
        ctx.translate(this.cx, this.cy);
        ctx.strokeStyle = `rgba(${rgb}, ${0.48 * hActive + this.hubFlash * 0.4})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, H * 1.14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    _drawDualAura(ctx, cx, cy, R, time, lightMode) {
      const mult = (lightMode === 'biolume' ? 1.3 : lightMode === 'flood' ? 1.15 : 1.0) + this.alignmentPulse * 0.4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Left warm solar amber aura
      const n0 = this.nodes[0];
      const g0 = ctx.createRadialGradient(n0.x, n0.y, R * 0.25, n0.x, n0.y, R * 1.65);
      g0.addColorStop(0, `rgba(255, 182, 76, ${0.18 * mult})`);
      g0.addColorStop(0.55, `rgba(182, 102, 28, ${0.08 * mult})`);
      g0.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g0;
      ctx.beginPath();
      ctx.arc(n0.x, n0.y, R * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Right cool bioluminescent cyan aura
      const n1 = this.nodes[1];
      const g1 = ctx.createRadialGradient(n1.x, n1.y, R * 0.25, n1.x, n1.y, R * 1.65);
      g1.addColorStop(0, `rgba(56, 240, 226, ${0.20 * mult})`);
      g1.addColorStop(0.55, `rgba(20, 134, 168, ${0.09 * mult})`);
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(n1.x, n1.y, R * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Center resonance burst when locked
      if (this.alignmentPulse > 0.02) {
        const pulse = 0.8 + 0.2 * Math.sin(time * 5.2);
        const gc = ctx.createRadialGradient(cx, cy, 4, cx, cy, R * 1.25);
        gc.addColorStop(0, `rgba(235, 255, 252, ${0.52 * this.alignmentPulse * pulse})`);
        gc.addColorStop(0.45, `rgba(56, 240, 226, ${0.24 * this.alignmentPulse})`);
        gc.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gc;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawBridgeFrame(ctx, cx, cy, R, H) {
      const spanHalf = this.nodeOffsetX;
      const barH = Math.max(18, R * 0.16);

      ctx.save();
      // Upper and lower stabilizing crescent rails behind hub
      ctx.strokeStyle = 'rgba(130, 102, 58, 0.52)';
      ctx.lineWidth = Math.max(6, R * 0.048);
      ctx.beginPath();
      ctx.moveTo(cx - spanHalf * 0.92, cy - R * 0.42);
      ctx.quadraticCurveTo(cx, cy - H * 1.75, cx + spanHalf * 0.92, cy - R * 0.42);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - spanHalf * 0.92, cy + R * 0.42);
      ctx.quadraticCurveTo(cx, cy + H * 1.75, cx + spanHalf * 0.92, cy + R * 0.42);
      ctx.stroke();

      // Main heavy riveted horizontal yoke beam linking both nodes
      const grad = ctx.createLinearGradient(cx - spanHalf, cy - barH, cx + spanHalf, cy + barH);
      grad.addColorStop(0, '#5a3f1f');
      grad.addColorStop(0.28, '#2d4745');
      grad.addColorStop(0.5, '#7c5d30');
      grad.addColorStop(0.72, '#1f454e');
      grad.addColorStop(1, '#26535d');

      ctx.fillStyle = grad;
      ctx.fillRect(cx - spanHalf, cy - barH * 0.5, spanHalf * 2, barH);
      ctx.strokeStyle = 'rgba(235, 198, 130, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - spanHalf, cy - barH * 0.5, spanHalf * 2, barH);

      // Decorative vertical anchor strut behind central hub
      ctx.fillStyle = 'rgba(16, 36, 46, 0.85)';
      ctx.fillRect(cx - 8, cy - H * 1.72, 16, H * 3.44);
      ctx.strokeStyle = 'rgba(202, 158, 92, 0.42)';
      ctx.strokeRect(cx - 8, cy - H * 1.72, 16, H * 3.44);

      // Upper/lower brass caps on vertical brace
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = '#5e4422';
        ctx.beginPath();
        ctx.arc(cx, cy + dir * H * 1.62, Math.max(5.5, R * 0.042), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 214, 154, 0.65)';
        ctx.stroke();
      });

      ctx.restore();
    }

    _drawSyncConduits(ctx, time) {
      const cx = this.cx;
      const cy = this.cy;
      const n0 = this.nodes[0];
      const n1 = this.nodes[1];
      const R = this.nodeRadius;
      const H = this.hubRadius;
      const glowMult = this.aligned ? 1.0 : this.coupled ? 0.72 : 0.25;

      ctx.save();
      ctx.lineCap = 'round';

      // Left energy channel (Solar Amber) → Central Hub
      ctx.strokeStyle = `rgba(255, 190, 88, ${0.22 + glowMult * 0.58})`;
      ctx.lineWidth = 3.2;
      ctx.setLineDash([8, 12]);
      ctx.lineDashOffset = -time * (this.coupled ? 42 : 12);
      ctx.beginPath();
      ctx.moveTo(n0.x + R * 0.96, cy);
      ctx.lineTo(cx - H * 0.96, cy);
      ctx.stroke();

      // Right energy channel (Abyssal Cyan) → Central Hub
      ctx.strokeStyle = `rgba(56, 240, 226, ${0.22 + glowMult * 0.58})`;
      ctx.lineDashOffset = -time * (this.coupled ? 42 : 12);
      ctx.beginPath();
      ctx.moveTo(n1.x - R * 0.96, cy);
      ctx.lineTo(cx + H * 0.96, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Stationary alignment target chevrons positioned on the bridge facing each node!
      this._drawBridgePointer(ctx, n0.x + R * 1.06, cy, Math.PI, '#ffbf5c', this.aligned, time);
      this._drawBridgePointer(ctx, n1.x - R * 1.06, cy, 0, '#38f0e2', this.aligned, time + 0.8);

      ctx.restore();
    }

    _drawBridgePointer(ctx, x, y, angle, color, aligned, time) {
      const pulse = 0.75 + 0.25 * Math.sin(time * 3.8);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = aligned ? '#ffffff' : color;
      ctx.shadowColor = color;
      ctx.shadowBlur = aligned ? 14 : 6;
      ctx.globalAlpha = aligned ? 1 : 0.72 * pulse;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-4, -5.5);
      ctx.lineTo(-4, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawStarWheelNode(ctx, node, R, time) {
      const p = node.palette;
      const isAlpha = node.id === 'alpha';

      ctx.save();
      ctx.translate(node.x, node.y);

      // 1. Outer meshing toothed gear ring (rotates WITH the star wheel!)
      this._drawToothedRim(ctx, R * 0.94, R * 1.045, this.gearTeethNode, node.wheelAngle, p, node.hover);

      // 2. Fixed protective brass bezel circle
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.935, 0, Math.PI * 2);
      ctx.fillStyle = p.skyEdge;
      ctx.fill();
      ctx.strokeStyle = p.rimLight;
      ctx.lineWidth = Math.max(2, R * 0.02);
      ctx.stroke();

      // 3. Clip inside the circular celestial viewport
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.91, 0, Math.PI * 2);
      ctx.clip();

      // Deep sky gradient distinct per node
      const sky = ctx.createRadialGradient(0, 0, R * 0.08, 0, 0, R * 0.92);
      sky.addColorStop(0, p.skyCore);
      sky.addColorStop(0.7, p.skyEdge);
      sky.addColorStop(1, '#02060c');
      ctx.fillStyle = sky;
      ctx.fillRect(-R, -R, R * 2, R * 2);

      // Rotating Star-Wheel Layer (celestial grid, background stars, constellation symbols)
      ctx.save();
      ctx.rotate(node.wheelAngle);

      // Engraved ecliptic/celestial coordinate grid
      ctx.strokeStyle = `rgba(${p.accentRgb}, 0.16)`;
      ctx.lineWidth = 1;
      [0.34, 0.58, 0.8].forEach((f) => {
        ctx.beginPath();
        ctx.arc(0, 0, R * f, 0, Math.PI * 2);
        ctx.stroke();
      });
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * R * 0.89, Math.sin(a) * R * 0.89);
        ctx.stroke();
      }

      // Twinkling background starfield
      for (let i = 0; i < node.bgStars.length; i++) {
        const s = node.bgStars[i];
        const sx = Math.cos(s.a) * (s.d * R);
        const sy = Math.sin(s.a) * (s.d * R);
        const tw = 0.55 + 0.45 * Math.sin(time * 2.2 + s.twinkle);
        ctx.fillStyle = `rgba(${p.accentRgb}, ${s.alpha * tw * 0.65})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * (R / 150), 0, Math.PI * 2);
        ctx.fill();
      }

      // Visible engraved constellation symbols with unique glowing patterns & sequence badges!
      const cOrbitR = R * 0.57;
      const cScale = R * 0.19;
      const lvl = this.getCurrentLevel();
      const step = this.getCurrentStep();
      const nodeIdx = node.id === 'alpha' ? 0 : 1;
      const activeConIdx = nodeIdx === 0 ? step.alpha : step.beta;
      const patList = nodeIdx === 0 ? PATTERN_COLORS_ALPHA : PATTERN_COLORS_BETA;
      const completedSet = this.completedConstellations[nodeIdx] || [];

      // Draw glowing circuitry arcs connecting completed sequence constellations
      if (completedSet.length >= 2) {
        ctx.save();
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.42)`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        completedSet.forEach((ci, k) => {
          const c = node.constellations[ci];
          const px = Math.cos(c.angle) * cOrbitR;
          const py = Math.sin(c.angle) * cOrbitR;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
      }

      node.constellations.forEach((con, idx) => {
        const cx = Math.cos(con.angle) * cOrbitR;
        const cy = Math.sin(con.angle) * cOrbitR;
        const pat = patList[idx % patList.length];
        const isActive = idx === activeConIdx;
        const isCompleted = completedSet.includes(idx);
        const seqPos = lvl.steps.findIndex((st) => (nodeIdx === 0 ? st.alpha : st.beta) === idx);
        const isPulsed = this.symbolPulse.node === nodeIdx && this.symbolPulse.conIdx === idx && this.symbolPulse.life > 0;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(con.angle + Math.PI / 2);

        // Unique glowing backing medallion for active, completed, or clicked symbols
        if (isActive || isCompleted || isPulsed) {
          const pulseBoost = isActive ? (0.85 + 0.15 * Math.sin(time * 4.2)) : 1;
          const rad = cScale * (isPulsed ? 1.8 : 1.55);
          const mg = ctx.createRadialGradient(0, 0, 2, 0, 0, rad);
          mg.addColorStop(0, `rgba(${pat.rgb}, ${(isCompleted ? 0.36 : isActive ? 0.30 : 0.42 * this.symbolPulse.life) * pulseBoost})`);
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.fill();

          if (isActive && !isCompleted) {
            // Subtle orbiting rune ring around the active sequence constellation
            ctx.save();
            ctx.strokeStyle = `rgba(${pat.rgb}, ${0.58 * pulseBoost})`;
            ctx.lineWidth = 1.1;
            ctx.setLineDash([5, 6]);
            ctx.lineDashOffset = -time * 24;
            ctx.beginPath();
            ctx.arc(0, 0, cScale * 0.92, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }
        }

        // Distinct glowing pattern line styling
        ctx.strokeStyle = isCompleted
          ? '#fff8dc'
          : isActive
            ? pat.hex
            : `rgba(${pat.rgb}, 0.52)`;
        ctx.lineWidth = isActive || isCompleted ? 2.0 : 1.25;
        if (pat.style === 'dashed' && !isCompleted && !isActive) {
          ctx.setLineDash([3, 3]);
        }
        ctx.beginPath();
        con.edges.forEach(([a, b]) => {
          const sa = con.stars[a];
          const sb = con.stars[b];
          ctx.moveTo(sa[0] * cScale, sa[1] * cScale);
          ctx.lineTo(sb[0] * cScale, sb[1] * cScale);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing star nodes (with 4-point astral flare on active/completed stars!)
        con.stars.forEach(([sx, sy], si) => {
          const px = sx * cScale;
          const py = sy * cScale;
          const starR = (si === 0 && (isActive || isCompleted) ? 3.4 : isActive ? 2.5 : 2.0) * (R / 145);

          ctx.fillStyle = isCompleted ? '#ffffff' : pat.hex;
          ctx.shadowColor = pat.hex;
          ctx.shadowBlur = isActive || isCompleted ? 10 : 4;
          ctx.beginPath();
          ctx.arc(px, py, starR, 0, Math.PI * 2);
          ctx.fill();

          if ((isActive || isCompleted) && si % 2 === 0) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(px - starR * 1.9, py);
            ctx.lineTo(px + starR * 1.9, py);
            ctx.moveTo(px, py - starR * 1.9);
            ctx.lineTo(px, py + starR * 1.9);
            ctx.stroke();
          }
        });
        ctx.shadowBlur = 0;

        // Crisp constellation label + Sequence index badge (1 / 2 / 3 or ✓)
        ctx.fillStyle = isCompleted ? '#fff8dc' : isActive ? pat.hex : `rgba(${pat.rgb}, 0.74)`;
        ctx.font = `600 ${Math.max(7, Math.round(R * 0.056))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(con.name, 0, cScale * 0.68);

        if (seqPos !== -1) {
          const bx = cScale * 0.68;
          const by = -cScale * 0.68;
          ctx.fillStyle = isCompleted ? '#2fe8be' : isActive ? pat.hex : 'rgba(10, 28, 42, 0.85)';
          ctx.strokeStyle = isCompleted ? '#d8fff4' : pat.hex;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(bx, by, 7.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = isCompleted || isActive ? '#051622' : pat.hex;
          ctx.font = '700 8px "JetBrains Mono", monospace';
          ctx.textBaseline = 'middle';
          ctx.fillText(isCompleted ? '✓' : String(seqPos + 1), bx, by + 0.5);
        }

        ctx.restore();
      });

      // Glowing alignment keystone diamond mounted right on the ACTIVE target constellation
      const activeCon = node.constellations[activeConIdx];
      const kx = Math.cos(activeCon.angle) * (R * 0.855);
      const ky = Math.sin(activeCon.angle) * (R * 0.855);
      this._drawKeystone(ctx, kx, ky, Math.max(5.5, R * 0.05), patList[activeConIdx % patList.length].hex, this.aligned, time);

      ctx.restore(); // end rotating starfield

      // 4. ROTATING STAR-WHEEL MASK (antique planisphere horizon aperture overlay!)
      ctx.save();
      ctx.rotate(node.maskAngle);
      this._drawHorizonMaskOverlay(ctx, R, node, isAlpha);
      ctx.restore();

      // 5. Outer degree tick ring + subtle glass dome sheen
      for (let i = 0; i < 36; i++) {
        const a = (i * Math.PI * 2) / 36;
        const major = i % 3 === 0;
        const r0 = R * (major ? 0.84 : 0.875);
        const r1 = R * 0.908;
        ctx.strokeStyle = major ? `rgba(${p.accentRgb}, 0.72)` : `rgba(${p.accentRgb}, 0.25)`;
        ctx.lineWidth = major ? 1.4 : 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }

      const glass = ctx.createLinearGradient(-R, -R, R * 0.8, R * 0.8);
      glass.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      glass.addColorStop(0.28, 'rgba(255, 255, 255, 0.03)');
      glass.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      glass.addColorStop(1, `rgba(${p.accentRgb}, 0.08)`);
      ctx.fillStyle = glass;
      ctx.fillRect(-R, -R, R * 2, R * 2);

      ctx.restore(); // end circle clip

      // 6. Central node axle jewel & glyph badge (clearly distinguishes Alpha ☉ vs Beta ☾!)
      const hubR = R * 0.215;
      const axGrad = ctx.createRadialGradient(-hubR * 0.25, -hubR * 0.25, 2, 0, 0, hubR);
      axGrad.addColorStop(0, p.rimLight);
      axGrad.addColorStop(0.55, p.rimMid);
      axGrad.addColorStop(1, p.rimDark);

      ctx.fillStyle = axGrad;
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.aligned ? '#ffffff' : p.accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#07131c';
      ctx.beginPath();
      ctx.arc(0, 0, hubR * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.accentBright;
      ctx.font = `700 ${Math.max(13, Math.round(hubR * 0.92))}px Cinzel, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.glyph, 0, 1);

      // Hover / active highlight ring
      if (node.hover > 0.02 || this.aligned) {
        ctx.strokeStyle = `rgba(${p.accentRgb}, ${Math.max(node.hover * 0.65, this.alignmentPulse * 0.7)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.925, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    _drawHorizonMaskOverlay(ctx, R, node, isAlpha) {
      const p = node.palette;
      const outerR = R * 0.91;

      // Translucent smoked brass/glass horizon mask with a large oval celestial window cutout
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      // Cutout window shape differentiates Alpha (wide solar lens) vs Beta (curved crescent astrolabe lens)
      if (isAlpha) {
        ctx.moveTo(R * 0.24 + R * 0.56, 0);
        ctx.ellipse(R * 0.14, 0, R * 0.58, R * 0.44, 0, 0, Math.PI * 2, true);
      } else {
        ctx.moveTo(-R * 0.14 + R * 0.58, 0);
        ctx.ellipse(-R * 0.14, 0, R * 0.58, R * 0.44, 0, 0, Math.PI * 2, true);
      }
      ctx.fillStyle = p.maskFill;
      ctx.fill('evenodd');

      // Engraved metallic rim tracing the cutout aperture window
      ctx.strokeStyle = `rgba(${p.accentRgb}, 0.62)`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (isAlpha) {
        ctx.ellipse(R * 0.14, 0, R * 0.58, R * 0.44, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(-R * 0.14, 0, R * 0.58, R * 0.44, 0, 0, Math.PI * 2);
      }
      ctx.stroke();

      // Delicate spider/rete pointer arcs framing the mask
      ctx.strokeStyle = `rgba(${p.accentRgb}, 0.28)`;
      ctx.lineWidth = 1;
      const sign = isAlpha ? -1 : 1;
      ctx.beginPath();
      ctx.arc(sign * R * 0.56, 0, R * 0.18, 0, Math.PI * 2);
      ctx.stroke();
    }

    _drawToothedRim(ctx, rootR, outerR, teeth, angle, p, hover) {
      ctx.save();
      ctx.rotate(angle);

      const step = (Math.PI * 2) / teeth;
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.18;
        const a2 = a0 + step * 0.48;
        const a3 = a0 + step * 0.66;
        const a4 = a0 + step * 0.9;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        else ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR);
        ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
      }
      ctx.closePath();

      const grad = ctx.createRadialGradient(-outerR * 0.25, -outerR * 0.25, rootR * 0.3, 0, 0, outerR);
      grad.addColorStop(0, p.rimLight);
      grad.addColorStop(0.55, p.rimMid);
      grad.addColorStop(1, p.rimDark);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = hover > 0.05 ? p.accentBright : `rgba(${p.accentRgb}, 0.55)`;
      ctx.lineWidth = hover > 0.05 ? 1.8 : 1.1;
      ctx.stroke();

      ctx.restore();
    }

    _drawCentralMechanism(ctx, cx, cy, H, time) {
      ctx.save();
      ctx.translate(cx, cy);

      // Subtle glowing halo when hovered or coupled
      const haloR = H * 1.48;
      const halo = ctx.createRadialGradient(0, 0, H * 0.2, 0, 0, haloR);
      const glowAlpha = 0.16 + this.hubHover * 0.18 + this.alignmentPulse * 0.28;
      halo.addColorStop(0, this.coupled ? `rgba(110, 245, 232, ${glowAlpha})` : `rgba(255, 196, 102, ${glowAlpha * 0.9})`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Main interlocking toothed brass drive wheel
      const hubPalette = {
        rimLight: '#f6d89c',
        rimMid: '#9d7236',
        rimDark: '#473018',
        accentRgb: this.coupled ? '56, 240, 226' : '255, 186, 86',
        accentBright: '#ffffff'
      };
      this._drawToothedRim(ctx, H * 0.85, H * 1.03, this.gearTeethHub, this.hubAngle, hubPalette, this.hubHover);

      // Inner dark escapement well
      ctx.fillStyle = '#071722';
      ctx.beginPath();
      ctx.arc(0, 0, H * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(244, 212, 150, 0.75)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Rotating spoked differential cage inside the central drive wheel
      ctx.save();
      ctx.rotate(this.hubAngle * 1.5);
      ctx.strokeStyle = 'rgba(226, 186, 114, 0.62)';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * H * 0.68, Math.sin(a) * H * 0.68);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing clutch ring indicating COUPLED (teal) vs SPLIT (amber)
      const pulse = 0.72 + 0.28 * Math.sin(time * 3.0);
      ctx.strokeStyle = this.aligned
        ? '#ffffff'
        : this.coupled
          ? `rgba(56, 240, 226, ${0.78 * pulse})`
          : `rgba(255, 178, 72, ${0.78 * pulse})`;
      ctx.lineWidth = 2.8;
      ctx.setLineDash(this.coupled ? [] : [6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, H * 0.50, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Core lens
      const coreR = H * 0.36;
      const coreGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, coreR);
      if (this.aligned) {
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.55, '#5ffcf0');
        coreGrad.addColorStop(1, '#125a72');
      } else if (this.coupled) {
        coreGrad.addColorStop(0, '#d8fffc');
        coreGrad.addColorStop(0.55, '#25c2cc');
        coreGrad.addColorStop(1, '#083244');
      } else {
        coreGrad.addColorStop(0, '#fff0c8');
        coreGrad.addColorStop(0.55, '#e89b3c');
        coreGrad.addColorStop(1, '#4a290b');
      }
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Magnetic dual-tone compass needle inside hub
      ctx.save();
      ctx.rotate(this.needleAngle + Math.PI / 2);
      ctx.fillStyle = '#ffe5aa';
      ctx.beginPath();
      ctx.moveTo(0, -H * 0.64);
      ctx.lineTo(3.4, 0);
      ctx.lineTo(-3.4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38f0e2';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.44);
      ctx.lineTo(2.8, 0);
      ctx.lineTo(-2.8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Center cap jewel
      ctx.fillStyle = '#182b34';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.coupled ? '#7efcf2' : '#ffcf74';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Compact hub caption below the drive gear
      ctx.fillStyle = this.coupled ? 'rgba(130, 250, 240, 0.85)' : 'rgba(255, 206, 122, 0.88)';
      ctx.font = `600 ${Math.max(8, Math.round(H * 0.16))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(this.coupled ? 'COUPLED DRIVE' : 'SPLIT DRIVE', 0, H * 1.15);

      ctx.restore();
    }

    _drawBallastPods(ctx, time) {
      const pods = this.getBallastNozzlePositions();
      const tankW = Math.max(16, this.nodeRadius * 0.145);
      const tankH = Math.max(36, this.nodeRadius * 0.305);
      const venting = this.ventTimer > 0;

      pods.forEach((pod, idx) => {
        const anchorNode = pod.side === 'alpha' ? this.nodes[0] : this.nodes[1];
        const isAmber = pod.side === 'alpha';

        ctx.save();
        // Connecting strut pipe
        ctx.strokeStyle = isAmber ? '#6b4d25' : '#244e56';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(anchorNode.x, anchorNode.y);
        ctx.lineTo(pod.x, pod.y);
        ctx.stroke();

        ctx.translate(pod.x, pod.y);

        // Shadow tank body
        ctx.fillStyle = '#030c14';
        this._roundRect(ctx, -tankW / 2, -tankH / 2, tankW, tankH, 5);
        ctx.fill();

        ctx.save();
        this._roundRect(ctx, -tankW / 2 + 2, -tankH / 2 + 5, tankW - 4, tankH - 10, 3);
        ctx.clip();

        const localBias = Math.sin(time * 0.9 + idx * 1.4) * 0.03;
        const chamberIdx = isAmber ? 0 : 1;
        const level = Math.min(0.95, Math.max(0.08, this.ballast[chamberIdx] + localBias));
        const innerH = tankH - 10;
        const waterTop = tankH / 2 - 5 - level * innerH;
        const wave = Math.sin(time * 2.8 + idx) * 1.8;

        const fluid = ctx.createLinearGradient(0, waterTop, 0, tankH / 2);
        if (venting) {
          fluid.addColorStop(0, 'rgba(255, 224, 152, 0.95)');
          fluid.addColorStop(1, isAmber ? 'rgba(182, 92, 18, 0.9)' : 'rgba(14, 108, 134, 0.92)');
        } else if (isAmber) {
          fluid.addColorStop(0, 'rgba(255, 214, 128, 0.9)');
          fluid.addColorStop(1, 'rgba(142, 78, 18, 0.92)');
        } else {
          fluid.addColorStop(0, 'rgba(116, 252, 246, 0.9)');
          fluid.addColorStop(1, 'rgba(10, 74, 108, 0.92)');
        }

        ctx.fillStyle = fluid;
        ctx.beginPath();
        ctx.moveTo(-tankW / 2, tankH / 2);
        ctx.lineTo(-tankW / 2, waterTop + wave);
        ctx.quadraticCurveTo(0, waterTop - wave, tankW / 2, waterTop + wave);
        ctx.lineTo(tankW / 2, tankH / 2);
        ctx.closePath();
        ctx.fill();

        // Meniscus line
        ctx.strokeStyle = 'rgba(240, 255, 255, 0.8)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-tankW / 2, waterTop + wave);
        ctx.quadraticCurveTo(0, waterTop - wave, tankW / 2, waterTop + wave);
        ctx.stroke();

        // Bubbles inside sight glass
        ctx.fillStyle = 'rgba(235, 255, 255, 0.72)';
        const list = this.tankBubbles[idx];
        for (let b = 0; b < list.length; b++) {
          const bb = list[b];
          const by = tankH / 2 - 5 - bb.v * level * innerH;
          const bx = bb.u * tankW;
          ctx.beginPath();
          ctx.arc(bx, by, bb.r * (venting ? 1.2 : 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Frame & end caps
        ctx.strokeStyle = venting ? '#ffd280' : isAmber ? 'rgba(242, 196, 114, 0.72)' : 'rgba(92, 224, 226, 0.68)';
        ctx.lineWidth = 1.4;
        this._roundRect(ctx, -tankW / 2, -tankH / 2, tankW, tankH, 5);
        ctx.stroke();

        ctx.fillStyle = '#573e20';
        ctx.fillRect(-tankW / 2 - 1.5, -tankH / 2 - 2.5, tankW + 3, 6.5);
        ctx.fillRect(-tankW / 2 - 1.5, tankH / 2 - 4, tankW + 3, 6.5);

        // Micro Fill (+) / Drain (−) signifier glyphs on upper vs lower clickable pods
        const isUpper = pod.y < anchorNode.y;
        ctx.fillStyle = isAmber ? 'rgba(255, 228, 174, 0.85)' : 'rgba(182, 255, 250, 0.85)';
        ctx.font = `700 ${Math.max(8, Math.round(tankW * 0.45))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isUpper ? '+' : '−', 0, isUpper ? -tankH / 2 - 9 : tankH / 2 + 10);

        ctx.restore();
      });

      // Live per-chamber Ballast % pill badges beside α & β outer pod clusters
      const bInfo = this.getBallastInfo();
      const labelSpecs = [
        { x: this.nodes[0].x - this.nodeRadius * 1.38, y: this.nodes[0].y, text: `α ${bInfo.alphaPct}%`, rgb: '255, 191, 92', col: '#ffd98a' },
        { x: this.nodes[1].x + this.nodeRadius * 1.38, y: this.nodes[1].y, text: `β ${bInfo.betaPct}%`, rgb: '56, 240, 226', col: '#94fff6' }
      ];
      labelSpecs.forEach((ls) => {
        ctx.save();
        ctx.font = `700 ${Math.max(8, Math.round(this.nodeRadius * 0.058))}px "JetBrains Mono", monospace`;
        const w = ctx.measureText(ls.text).width + 12;
        ctx.fillStyle = 'rgba(3, 13, 22, 0.82)';
        ctx.strokeStyle = `rgba(${ls.rgb}, ${bInfo.imbalanced ? 0.92 : 0.48})`;
        ctx.lineWidth = 1.1;
        this._roundRect(ctx, ls.x - w / 2, ls.y - 9, w, 18, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ls.col;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ls.text, ls.x, ls.y + 0.5);
        ctx.restore();
      });
    }

    _drawNodeLabel(ctx, node, R) {
      const p = node.palette;
      const y = node.y + R * 1.15;
      const padX = 12;
      const fontSize = Math.max(8.5, Math.round(R * 0.066));

      ctx.save();
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      const locked = this.nodeLockState[node.id === 'alpha' ? 0 : 1];
      const step = this.getCurrentStep();
      const targetName = node.constellations[node.id === 'alpha' ? step.alpha : step.beta].name;
      const text = locked ? `✓ ${node.symbol} · ${targetName} LOCKED` : `NODE ${node.symbol} · ${targetName}`;
      const w = ctx.measureText(text).width + padX * 2 + 12;
      const h = fontSize + 10;

      ctx.fillStyle = 'rgba(3, 13, 22, 0.76)';
      ctx.strokeStyle = `rgba(${p.accentRgb}, 0.58)`;
      ctx.lineWidth = 1.1;
      this._roundRect(ctx, node.x - w / 2, y - h / 2, w, h, h / 2);
      ctx.fill();
      ctx.stroke();

      // Color indicator dot
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(node.x - w / 2 + 10, y, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.accentBright;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, node.x + 5, y + 0.5);
      ctx.restore();
    }

    _drawKeystone(ctx, x, y, size, color, aligned, time) {
      const pulse = 0.76 + 0.24 * Math.sin(time * 3.8);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = aligned ? '#ffffff' : color;
      ctx.shadowColor = color;
      ctx.shadowBlur = aligned ? 14 : 7;
      ctx.globalAlpha = aligned ? 1 : pulse;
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

  ns.TwoNodePlanisphere = TwoNodePlanisphere;
  // Backward-compatibility alias in case referenced elsewhere
  ns.ChamberBallastPlanisphere = TwoNodePlanisphere;
})(window.Nautilus = window.Nautilus || {});
