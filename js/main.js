/* ==========================================================================
   NAUTILUS PLANISPHERE — Main Engine Loop, Dual-Node Camera, Lighting & HUD
   ========================================================================== */
(function (ns) {
  'use strict';

  class NautilusApp {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.radarCanvas = document.getElementById('radarCanvas');
      this.radarCtx = this.radarCanvas ? this.radarCanvas.getContext('2d') : null;

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.mode = 'title'; // 'title' | 'playing'
      this.lightMode = 'abyssal'; // 'abyssal' | 'biolume' | 'flood'
      this.time = 0;
      this.lastFrame = 0;
      this.zoom = 0.94;
      this.targetZoom = 0.94;

      this.pointer = {
        x: this.width * 0.5,
        y: this.height * 0.5,
        nx: 0,
        ny: 0,
        active: false
      };
      this.parallax = { x: 0, y: 0 };
      this.panOffset = { x: 0, y: 0 };
      this.targetPanOffset = { x: 0, y: 0 };
      this.dashTimer = 0; // active rapid shift burst timer
      this.dashCooldown = 0;
      this.ghostTrail = []; // fading afterimages during rapid shifts
      this.prevWaveZone = 'clear';

      this.depth = 4218;
      this.displayDepth = 4218;
      this.toastTimer = null;
      this.completeTimer = null;
      this.failTimer = null;
      this.bonusTimer = null;
      this.shakeTime = 0;
      this.levelStartTime = 0;
      // Countdown-based portal activation timer
      this.timeLimit = 60;
      this.timeRemaining = 60;
      this.lastTickSec = 60;
      this.failureReason = 'pressure'; // 'pressure' | 'timeout'
      this.tutorialSeen = false;
      this.keys = new Set();

      // Subsystems
      this.audio = new ns.AbyssalAudio();
      this.particles = new ns.ParticleSystem(this.width, this.height);
      this.env = new ns.AbyssalEnvironment(this.width, this.height);
      this.planisphere = new ns.FourNodePlanisphere();
      this.depthWaves = new ns.CrushingDepthSystem(this.width, this.height);
      this.hazards = new ns.AbyssalHazards(this.width, this.height);
      this.finalChamber = new ns.FinalNautilusChamber(this.width, this.height);
      this.guardian = new ns.MechanicalGuardian(this.width, this.height);
      this.lightTransform = 0;

      this._cacheElements();
      this._handleResize();
      this._bindEvents();

      // Seed subtle opening bubbles behind the dual-node chamber
      this.particles.spawnBubbleBurst(this.width * 0.5, this.height * 0.68, 18, 140, 0.85);

      this.lastFrame = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _cacheElements() {
      this.els = {
        body: document.body,
        titleScreen: document.getElementById('titleScreen'),
        startBtn: document.getElementById('startGameBtn'),
        startMasterBtn: document.getElementById('startMasterBtn'),
        startFinalBtn: document.getElementById('startFinalBtn'),
        titleAudioBtn: document.getElementById('titleAudioBtn'),
        gameHud: document.getElementById('gameHud'),
        sonarBtn: document.getElementById('sonarBtn'),
        ventBtn: document.getElementById('ventBtn'),
        centerBtn: document.getElementById('centerBtn'),
        evadeBtn: document.getElementById('evadeBtn'),
        shiftButtons: document.querySelectorAll('.shift-btn'),
        waveStatusPill: document.getElementById('waveStatusPill'),
        hazardStatusPill: document.getElementById('hazardStatusPill'),
        audioToggleBtn: document.getElementById('audioToggleBtn'),
        menuBtn: document.getElementById('menuBtn'),
        clutchToggleBtn: document.getElementById('clutchToggleBtn'),
        layerToggleBtn: document.getElementById('layerToggleBtn'),
        objPct: document.getElementById('objPct'),
        objLevelTitle: document.getElementById('objLevelTitle'),
        objSeqDots: document.getElementById('objSeqDots'),
        countdownWidget: document.getElementById('countdownWidget'),
        countdownRingFill: document.getElementById('countdownRingFill'),
        countdownText: document.getElementById('countdownText'),
        countdownBonus: document.getElementById('countdownBonus'),
        failBadgeText: document.getElementById('failBadgeText'),
        failTitle: document.getElementById('failTitle'),
        failDesc: document.getElementById('failDesc'),
        objProgressFill: document.getElementById('objProgressFill'),
        chipAlpha: document.getElementById('chipAlpha'),
        chipAlphaName: document.getElementById('chipAlphaName'),
        chipAlphaMark: document.getElementById('chipAlphaMark'),
        chipBeta: document.getElementById('chipBeta'),
        chipBetaName: document.getElementById('chipBetaName'),
        chipBetaMark: document.getElementById('chipBetaMark'),
        chipGamma: document.getElementById('chipGamma'),
        chipGammaName: document.getElementById('chipGammaName'),
        chipGammaMark: document.getElementById('chipGammaMark'),
        chipDelta: document.getElementById('chipDelta'),
        chipDeltaName: document.getElementById('chipDeltaName'),
        chipDeltaMark: document.getElementById('chipDeltaMark'),
        chipEpsilon: document.getElementById('chipEpsilon'),
        chipEpsilonName: document.getElementById('chipEpsilonName'),
        chipEpsilonMark: document.getElementById('chipEpsilonMark'),
        epsilonCtrl: document.getElementById('epsilonCtrl'),
        levelCompleteOverlay: document.getElementById('levelCompleteOverlay'),
        completeBadgeText: document.getElementById('completeBadgeText'),
        completeTitle: document.getElementById('completeTitle'),
        completeDesc: document.getElementById('completeDesc'),
        completeTime: document.getElementById('completeTime'),
        completeTargets: document.getElementById('completeTargets'),
        completePortal: document.getElementById('completePortal'),
        nextLevelBtn: document.getElementById('nextLevelBtn'),
        replayLevelBtn: document.getElementById('replayLevelBtn'),
        inspectPortalBtn: document.getElementById('inspectPortalBtn'),
        challengeFailedOverlay: document.getElementById('challengeFailedOverlay'),
        failLevel: document.getElementById('failLevel'),
        failTargets: document.getElementById('failTargets'),
        failPeak: document.getElementById('failPeak'),
        restartChallengeBtn: document.getElementById('restartChallengeBtn'),
        failedMenuBtn: document.getElementById('failedMenuBtn'),
        levelButtons: document.querySelectorAll('.lvl-pill'),
        tutorialBtn: document.getElementById('tutorialBtn'),
        pressureTutorial: document.getElementById('pressureTutorial'),
        closeTutorialBtn: document.getElementById('closeTutorialBtn'),
        hullValue: document.getElementById('hullValue'),
        hullBarFill: document.getElementById('hullBarFill'),
        pressureAlertVignette: document.getElementById('pressureAlertVignette'),
        skyLightTransform: document.getElementById('skyLightTransform'),
        victoryScreen: document.getElementById('victoryScreen'),
        finalScoreValue: document.getElementById('finalScoreValue'),
        finalRankBadge: document.getElementById('finalRankBadge'),
        vicTimeLeft: document.getElementById('vicTimeLeft'),
        vicPeakPress: document.getElementById('vicPeakPress'),
        vicTargets: document.getElementById('vicTargets'),
        victoryReplayBtn: document.getElementById('victoryReplayBtn'),
        victoryMenuBtn: document.getElementById('victoryMenuBtn'),
        alphaCtrl: document.querySelector('.ring-control.node-alpha'),
        betaCtrl: document.querySelector('.ring-control.node-beta'),
        gammaCtrl: document.querySelector('.ring-control.node-gamma'),
        deltaCtrl: document.querySelector('.ring-control.node-delta'),
        hubCtrl: document.querySelector('.ring-control.hub-drive'),
        ballastSlider: document.getElementById('ballastSlider'),
        ballastTrimLabel: document.getElementById('ballastTrimLabel'),
        ballastAlphaTag: document.getElementById('ballastAlphaTag'),
        ballastBetaTag: document.getElementById('ballastBetaTag'),
        equalizeBtn: document.getElementById('equalizeBtn'),
        ballastButtons: document.querySelectorAll('.ballast-btn'),
        ballastReadout: document.getElementById('ballastReadout'),
        nodeAlphaReadout: document.getElementById('nodeAlphaReadout'),
        nodeBetaReadout: document.getElementById('nodeBetaReadout'),
        pressureValue: document.getElementById('pressureValue'),
        alignmentReadout: document.getElementById('alignmentReadout'),
        zoneStatus: document.getElementById('zoneStatus'),
        statusToast: document.getElementById('statusToast'),
        lightButtons: document.querySelectorAll('.mode-pill'),
        nudgeButtons: document.querySelectorAll('.nudge-btn')
      };
    }

    _handleResize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.particles.resize(this.width, this.height, false);
      this.env.rebuild(this.width, this.height);
      if (this.depthWaves) this.depthWaves.resize(this.width, this.height);
      if (this.hazards) this.hazards.resize(this.width, this.height);
      if (this.finalChamber) this.finalChamber.resize(this.width, this.height);
      if (this.guardian) this.guardian.resize(this.width, this.height);
    }

    _syncClutchUI() {
      if (!this.els.clutchToggleBtn) return;
      const coupled = this.planisphere.coupled;
      this.els.clutchToggleBtn.textContent = coupled ? 'Coupled' : 'Split';
      this.els.clutchToggleBtn.classList.toggle('coupled', coupled);
      this.els.clutchToggleBtn.classList.toggle('split', !coupled);
    }

    _syncLayerUI() {
      if (!this.els.layerToggleBtn) return;
      const isMask = this.planisphere.controlLayer === 'mask';
      this.els.layerToggleBtn.textContent = isMask ? 'Mask' : 'Wheel';
      this.els.layerToggleBtn.classList.toggle('layer-mask', isMask);
      this.els.layerToggleBtn.classList.toggle('layer-wheel', !isMask);
    }

    _toggleLayer() {
      const next = this.planisphere.controlLayer === 'wheel' ? 'mask' : 'wheel';
      this.planisphere.setControlLayer(next);
      this._syncLayerUI();
      this.audio.playGearTick(next === 'mask' ? 1.32 : 0.94);
      this.showToast(next === 'mask' ? 'Control Layer: Horizon Masks' : 'Control Layer: Star-Wheels');
    }

    _toggleClutch() {
      const coupled = this.planisphere.toggleCoupled();
      this._syncClutchUI();
      this._syncLayerUI();
      this.audio.playGearTick(coupled ? 1.25 : 0.82);
      this.showToast(coupled ? 'Gear Clutch Engaged · Nodes Coupled' : 'Gear Clutch Released · Independent Nodes');
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._handleResize());

      this.els.startBtn.addEventListener('click', () => this.startGame(1));
      if (this.els.startMasterBtn) {
        this.els.startMasterBtn.addEventListener('click', () => this.startGame(5));
      }
      if (this.els.startFinalBtn) {
        this.els.startFinalBtn.addEventListener('click', () => this.startGame(6));
      }
      this.els.menuBtn.addEventListener('click', () => this.returnToTitle());

      const handleAudioToggle = () => {
        const muted = this.audio.toggleMute();
        this.els.body.classList.toggle('audio-muted', muted);
        this.showToast(muted ? 'Hydrophone Muted' : 'Hydrophone Active');
      };
      this.els.titleAudioBtn.addEventListener('click', handleAudioToggle);
      this.els.audioToggleBtn.addEventListener('click', handleAudioToggle);

      this.els.sonarBtn.addEventListener('click', () => this.triggerSonar());
      this.els.ventBtn.addEventListener('click', () => this.triggerVent());
      if (this.els.centerBtn) {
        this.els.centerBtn.addEventListener('click', () => this.centerPlanisphere());
      }
      if (this.els.evadeBtn) {
        this.els.evadeBtn.addEventListener('click', () => this.rapidEvadeToSafe());
      }
      if (this.els.shiftButtons) {
        this.els.shiftButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const [dx, dy] = btn.dataset.shift.split(',').map(Number);
            if (dx === 0 && dy === 0) this.centerPlanisphere();
            else this.rapidShiftBy(dx, dy);
          });
        });
      }

      if (this.els.clutchToggleBtn) {
        this.els.clutchToggleBtn.addEventListener('click', () => this._toggleClutch());
      }
      if (this.els.layerToggleBtn) {
        this.els.layerToggleBtn.addEventListener('click', () => this._toggleLayer());
      }
      if (this.els.replayLevelBtn) {
        this.els.replayLevelBtn.addEventListener('click', () => this.selectLevel(this.planisphere.levelIndex + 1));
      }
      if (this.els.nextLevelBtn) {
        this.els.nextLevelBtn.addEventListener('click', () => {
          const nextNum = Math.min(6, this.planisphere.levelIndex + 2);
          this.selectLevel(nextNum);
        });
      }
      if (this.els.levelButtons) {
        this.els.levelButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            this.selectLevel(Number(btn.dataset.level));
          });
        });
      }
      if (this.els.inspectPortalBtn) {
        this.els.inspectPortalBtn.addEventListener('click', () => this.hideLevelComplete());
      }
      if (this.els.restartChallengeBtn) {
        this.els.restartChallengeBtn.addEventListener('click', () => this.selectLevel(this.planisphere.levelIndex + 1));
      }
      if (this.els.failedMenuBtn) {
        this.els.failedMenuBtn.addEventListener('click', () => this.returnToTitle());
      }
      if (this.els.victoryReplayBtn) {
        this.els.victoryReplayBtn.addEventListener('click', () => this.selectLevel(1));
      }
      if (this.els.victoryMenuBtn) {
        this.els.victoryMenuBtn.addEventListener('click', () => this.returnToTitle());
      }
      if (this.els.tutorialBtn) {
        this.els.tutorialBtn.addEventListener('click', () => this.showPressureTutorial());
      }
      if (this.els.closeTutorialBtn) {
        this.els.closeTutorialBtn.addEventListener('click', () => this.hidePressureTutorial());
      }
      if (this.els.equalizeBtn) {
        this.els.equalizeBtn.addEventListener('click', () => this.equalizeChambers());
      }
      if (this.els.ballastButtons) {
        this.els.ballastButtons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.chamber);
            const delta = Number(btn.dataset.delta);
            const val = this.planisphere.adjustChamberBallast(idx, delta, this.particles);
            this._syncBallastUI();
            this.audio.playGearTick(delta > 0 ? 1.15 : 0.85);
            this.showToast(`Chamber ${idx === 0 ? 'α' : 'β'} Ballast ${Math.round(val * 100)}%`);
          });
        });
      }

      // Ballast trim slider
      this.els.ballastSlider.addEventListener('input', (e) => {
        const pct = Number(e.target.value);
        this.planisphere.setBallast(pct / 100);
        this.els.ballastTrimLabel.textContent = `${pct}%`;
        if (this.els.ballastReadout) this.els.ballastReadout.textContent = `${pct}`;
        this.depth = Math.round(4140 + (pct / 100) * 165);
        this.audio.playGearTick(0.8 + (pct / 100) * 0.4);
      });

      // Light mode selector
      this.els.lightButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.lightMode = btn.dataset.light;
          this.els.lightButtons.forEach((b) => b.classList.toggle('active', b === btn));
          this.audio.playGearTick(1.2);
          const labels = {
            abyssal: 'Abyssal Trench Optics',
            biolume: 'Bioluminescent Spectrum',
            flood: 'Bathysphere Floodlights'
          };
          this.showToast(labels[this.lightMode] || 'Optics Adjusted');
        });
      });

      // Node α, Node β, and Central Drive Hub nudge buttons
      this.els.nudgeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.target;
          const dir = Number(btn.dataset.dir);
          if (target === 'hub') {
            this.planisphere.nudgeHub(dir);
            this.audio.playGearTick(1.08);
          } else {
            const nodeIdx = Number(btn.dataset.node);
            this.planisphere.nudgeNode(nodeIdx, dir);
            this.audio.playGearTick(nodeIdx === 0 ? 0.92 : 1.18);
          }
        });
      });

      // Pointer tracking, dual-node / hub dragging & sonar clicks
      this.canvas.addEventListener('pointermove', (e) => {
        if (this.planisphere.failed) return;
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left;
        this.pointer.y = e.clientY - rect.top;
        this.pointer.nx = (this.pointer.x / Math.max(1, this.width)) * 2 - 1;
        this.pointer.ny = (this.pointer.y / Math.max(1, this.height)) * 2 - 1;
        this.pointer.active = true;

        if (this.mode === 'playing') {
          const state = this.planisphere.pointerMove(this.pointer.x, this.pointer.y);
          this.els.body.classList.toggle('hovering-ring', state.hovering);
          if (state.dragging) {
            this.audio.playGearTick(state.target === 'alpha' ? 0.9 : state.target === 'beta' ? 1.15 : 1.02);
          }
        }
      });

      this.canvas.addEventListener('pointerleave', () => {
        this.pointer.active = false;
        this.planisphere.pointerUp();
        this.els.body.classList.remove('dragging-ring', 'hovering-ring');
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.mode !== 'playing') return;
        if (this.planisphere.failed) return;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const symHit = this.planisphere.hitTestConstellation(x, y);
        if (symHit) {
          this.planisphere.pulseSymbol(symHit.nodeIdx, symHit.conIdx);
          const lvl = this.planisphere.getCurrentLevel();
          const stepPos = lvl.steps.findIndex((st) => (symHit.nodeIdx === 0 ? st.alpha : st.beta) === symHit.conIdx);
        const name = this.planisphere.nodes[symHit.nodeIdx].symbol;
          const tag = stepPos === this.planisphere.stepIndex
            ? `Step ${stepPos + 1} Active Target`
            : stepPos !== -1
              ? (stepPos < this.planisphere.stepIndex ? `Step ${stepPos + 1} Completed` : `Sequence Step ${stepPos + 1}`)
              : 'Star Chart Symbol';
          this.showToast(`${symHit.name} (${name}) · ${tag}`);
        }

        const res = this.planisphere.pointerDown(x, y, e.shiftKey);
        if (res.type === 'node' || res.type === 'hub') {
          this.els.body.classList.add('dragging-ring');
          this.audio.playGearTick(res.type === 'hub' ? 1.05 : res.index === 0 ? 0.92 : 1.18);
        } else if (res.type === 'ballast') {
          // Upper pods (0/2? indices: 0=alpha-bottom, 1=alpha-top, 2=beta-bottom, 3=beta-top)
          const pods = this.planisphere.getBallastNozzlePositions();
          const pod = pods[res.index];
          const chamberIdx = pod.side === 'alpha' ? 0 : 1;
          const isUpper = pod.y < this.planisphere.nodes[chamberIdx].y;
          const delta = isUpper ? 0.08 : -0.08;
          const next = this.planisphere.adjustChamberBallast(chamberIdx, delta, this.particles);
          this._syncBallastUI();
          this.audio.playGearTick(delta > 0 ? 1.12 : 0.84);
          this.showToast(`Chamber ${chamberIdx === 0 ? 'α' : 'β'} ${isUpper ? 'Filled' : 'Drained'} · ${Math.round(next * 100)}%`);
        } else {
          // Clicking open abyssal water fires a sonar beacon AND smoothly repositions the planisphere there!
          this.setPlanisphereTarget(x, y);
          this.particles.triggerSonarWave(x, y, Math.min(this.width, this.height) * 0.42);
          this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy, 10, 42, 1.0);
          this.audio.playSonarPing(0.65);
        }
      });

      // Smooth mouse wheel rotation over either node or central hub (Shift toggles Wheel/Mask)
      this.canvas.addEventListener('wheel', (e) => {
        if (this.mode !== 'playing') return;
        if (this.planisphere.failed) return;
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const res = this.planisphere.applyWheelDelta(x, y, e.deltaY, e.shiftKey);
        if (res) {
          e.preventDefault();
          this.audio.playGearTick(res.target === 'alpha' ? 0.92 : res.target === 'beta' ? 1.18 : 1.05);
        }
      }, { passive: false });

      window.addEventListener('pointerup', () => {
        const res = this.planisphere.pointerUp();
        this.els.body.classList.remove('dragging-ring');
        if (res && res.clickedHub && this.mode === 'playing') {
          this._toggleClutch();
        }
      });

      // Smooth hold-to-rotate keyboard state + instant shortcut triggers
      window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        if (this.mode !== 'playing') {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.startGame();
          }
          return;
        }

        this.keys.add(k);

        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === ' ') {
          e.preventDefault();
        }

        if (e.repeat) return;

        if (this.planisphere.failed) {
          if (k === 'r' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.selectLevel(this.planisphere.levelIndex + 1);
          } else if (e.key === 'Escape') {
            this.returnToTitle();
          }
          return;
        }

        if (e.key === ' ') {
          this.triggerSonar();
        } else if (k === 'v') {
          this.triggerVent();
        } else if (k === '0') {
          this.centerPlanisphere();
        } else if (k === 'f') {
          this.rapidEvadeToSafe();
        } else if (k === 'b') {
          this.equalizeChambers();
        } else if (k === 'c') {
          this._toggleClutch();
        } else if (k === 'w') {
          this._toggleLayer();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const sel = this.planisphere.cycleSelectedTarget();
          this.audio.playGearTick(1.12);
          this.showToast(`Selected: ${sel === 'alpha' ? 'Node α · Solstice' : sel === 'beta' ? 'Node β · Abyssal' : 'Central Drive Hub'}`);
        } else if (k === '1') {
          this.planisphere.setSelectedTarget('alpha');
          this.audio.playGearTick(0.88);
          this.showToast('Selected: Node α · Solstice');
        } else if (k === '2') {
          this.planisphere.setSelectedTarget('beta');
          this.audio.playGearTick(1.0);
          this.showToast('Selected: Node β · Abyssal');
        } else if (k === '3') {
          this.planisphere.setSelectedTarget('gamma');
          this.audio.playGearTick(1.12);
          this.showToast('Selected: Node γ · Zenith');
        } else if (k === '4') {
          this.planisphere.setSelectedTarget('delta');
          this.audio.playGearTick(1.24);
          this.showToast('Selected: Node δ · Nadir');
        } else if (k === '5') {
          this.planisphere.setSelectedTarget('hub');
          this.audio.playGearTick(1.05);
          this.showToast('Selected: Central Drive Hub');
        } else if (k === 'u' || k === 'o') {
          this.planisphere.spawnRipple('gamma');
          this.audio.playGearTick(1.14);
        } else if (k === '[' || k === ']') {
          this.planisphere.spawnRipple('delta');
          this.audio.playGearTick(1.26);
        } else if (k === 'a') {
          this.planisphere.alignAllNodes();
          this.audio.playGearTick(1.25);
          this.showToast('Synchronizing Dual Star-Wheels…');
        } else if (k === 'm') {
          const muted = this.audio.toggleMute();
          this.els.body.classList.toggle('audio-muted', muted);
        } else if (e.key === 'Escape') {
          this.keys.clear();
          this.returnToTitle();
        } else if (k === 'q' || k === 'e') {
          this.planisphere.spawnRipple('alpha');
          this.audio.playGearTick(0.92);
        } else if (k === 'z' || k === 'x') {
          this.planisphere.spawnRipple('alpha');
          this.audio.playGearTick(1.24);
        } else if (k === 'j' || k === 'l') {
          this.planisphere.spawnRipple('beta');
          this.audio.playGearTick(1.15);
        } else if (k === ',' || k === '.') {
          this.planisphere.spawnRipple('beta');
          this.audio.playGearTick(1.38);
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.key.toLowerCase());
      });

      window.addEventListener('blur', () => {
        this.keys.clear();
      });
    }

    startGame(initialLevel = 1) {
      if (this.mode === 'playing') return;
      this.mode = 'playing';
      this.targetZoom = 1.0;

      // Initialize selected challenge level (1 = Meridian Cross, 4 = Grand Convergence Master Challenge)
      this.panOffset.x = 0;
      this.panOffset.y = 0;
      this.targetPanOffset.x = 0;
      this.targetPanOffset.y = 0;
      this.prevWaveZone = 'clear';
      if (this.depthWaves) this.depthWaves.reset();
      if (this.hazards) this.hazards.resetForLevel(initialLevel - 1);
      if (this.guardian) this.guardian.reset();
      this.lightTransform = 0;
      if (this.els.skyLightTransform) this.els.skyLightTransform.classList.remove('active');
      this.hideVictoryScreen();
      this._resetCountdown(initialLevel);
      this.planisphere.loadLevel(initialLevel);
      if (this.els.levelButtons) {
        this.els.levelButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.level) === initialLevel));
      }
      this.levelStartTime = this.time;
      this.hideLevelComplete();

      this.els.body.classList.remove('mode-title');
      this.els.body.classList.add('mode-playing');
      this.els.gameHud.setAttribute('aria-hidden', 'false');
      this._syncClutchUI();
      this._syncLayerUI();

      this.audio.unlock();
      this.audio.playSonarPing(1.0);

      setTimeout(() => {
        this.planisphere.triggerVent(this.particles);
        this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        this.audio.playBallastVent();
      }, 280);

      this.showToast('Level I · Align ORION (α) and LYRA (β) inside the apertures');
      if (!this.tutorialSeen) {
        setTimeout(() => {
          if (this.mode === 'playing') this.showPressureTutorial();
        }, 700);
      }
    }

    showPressureTutorial() {
      if (!this.els.pressureTutorial) return;
      this.els.pressureTutorial.classList.add('visible');
      this.els.pressureTutorial.setAttribute('aria-hidden', 'false');
    }

    hidePressureTutorial() {
      if (!this.els.pressureTutorial) return;
      this.tutorialSeen = true;
      this.els.pressureTutorial.classList.remove('visible');
      this.els.pressureTutorial.setAttribute('aria-hidden', 'true');
    }

    setPlanisphereTarget(screenX, screenY) {
      const baseCx = this.width * 0.5;
      const baseCy = this.height * 0.465;
      const maxX = Math.max(90, this.width * 0.30);
      const maxY = Math.max(70, this.height * 0.26);
      this.targetPanOffset.x = Math.max(-maxX, Math.min(maxX, screenX - baseCx));
      this.targetPanOffset.y = Math.max(-maxY, Math.min(maxY, screenY - baseCy));
    }

    rapidShiftBy(dirX, dirY) {
      if (this.mode !== 'playing' || this.planisphere.failed) return;
      const maxX = Math.max(90, this.width * 0.30);
      const maxY = Math.max(70, this.height * 0.26);
      const stepX = maxX * 0.72;
      const stepY = maxY * 0.78;
      this.targetPanOffset.x = Math.max(-maxX, Math.min(maxX, this.targetPanOffset.x + dirX * stepX));
      this.targetPanOffset.y = Math.max(-maxY, Math.min(maxY, this.targetPanOffset.y + dirY * stepY));
      this.dashTimer = 0.42;
      this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy, 16, 48, 1.35);
      this.audio.playThrusterDash();
    }

    rapidEvadeToSafe() {
      if (this.mode !== 'playing' || this.planisphere.failed) return;
      if (this.dashCooldown > 0) {
        this.showToast(`Thrusters recharging (${this.dashCooldown.toFixed(1)}s)`);
        return;
      }
      const safe = this.depthWaves.getSafePosition(this.planisphere.cx, this.planisphere.cy);
      this.setPlanisphereTarget(safe.x, safe.y);
      this.dashTimer = 0.55;
      this.dashCooldown = 1.4;
      this.planisphere.pressureSurge = Math.max(0, this.planisphere.pressureSurge - 0.14);
      this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy, 24, 58, 1.5);
      this.particles.triggerSonarWave(safe.x, safe.y, 180);
      this.audio.playThrusterDash();
      this.showToast('Rapid Shift · Evading to Safe Corridor');
    }

    centerPlanisphere() {
      this.targetPanOffset.x = 0;
      this.targetPanOffset.y = 0;
      this.audio.playGearTick(1.0);
      this.showToast('Planisphere Centered');
    }

    _resetCountdown(levelNum) {
      const limits = { 1: 60, 2: 95, 3: 125, 4: 180, 5: 120, 6: 180 };
      this.timeLimit = limits[levelNum] || 60;
      this.timeRemaining = this.timeLimit;
      this.lastTickSec = Math.ceil(this.timeRemaining);
      this.failureReason = 'pressure';
      this._updateCountdownUI();
    }

    _updateCountdownUI() {
      const rem = Math.max(0, this.timeRemaining);
      const mins = String(Math.floor(rem / 60)).padStart(2, '0');
      const secs = String(Math.ceil(rem % 60 === 0 && rem > 0 ? 0 : rem % 60)).padStart(2, '0');
      if (this.els.countdownText) {
        const totalSec = Math.ceil(rem);
        const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
        const ss = String(totalSec % 60).padStart(2, '0');
        this.els.countdownText.textContent = `${mm}:${ss}`;
      }
      if (this.els.countdownRingFill) {
        const circ = 94.25; // 2 * pi * 15
        const ratio = Math.max(0, Math.min(1, rem / Math.max(1, this.timeLimit)));
        this.els.countdownRingFill.style.strokeDashoffset = String(circ * (1 - ratio));
      }
      if (this.els.countdownWidget) {
        const pct = rem / Math.max(1, this.timeLimit);
        const urgent = rem <= 10 && rem > 0;
        const caution = !urgent && (rem <= 20 || pct <= 0.35);
        this.els.countdownWidget.classList.toggle('urgent', urgent);
        this.els.countdownWidget.classList.toggle('caution', caution);
      }
      void mins; void secs;
    }

    _showTimeBonus(sec) {
      if (!this.els.countdownBonus) return;
      this.els.countdownBonus.textContent = `+${sec}s`;
      this.els.countdownBonus.classList.add('show');
      clearTimeout(this.bonusTimer);
      this.bonusTimer = setTimeout(() => {
        if (this.els.countdownBonus) this.els.countdownBonus.classList.remove('show');
      }, 1250);
    }

    selectLevel(levelNum) {
      clearTimeout(this.completeTimer);
      clearTimeout(this.failTimer);
      this.shakeTime = 0;
      this.panOffset.x = 0;
      this.panOffset.y = 0;
      this.targetPanOffset.x = 0;
      this.targetPanOffset.y = 0;
      this.prevWaveZone = 'clear';
      if (this.depthWaves) this.depthWaves.reset();
      if (this.hazards) this.hazards.resetForLevel(levelNum - 1);
      if (this.guardian) this.guardian.reset();
      this.lightTransform = 0;
      if (this.els.skyLightTransform) this.els.skyLightTransform.classList.remove('active');
      this.hideVictoryScreen();
      this._resetCountdown(levelNum);
      this.hideLevelComplete();
      this.hideChallengeFailed();
      this.planisphere.loadLevel(levelNum);
      this.levelStartTime = this.time;
      this._syncClutchUI();
      this._syncLayerUI();
      this._syncBallastUI();
      if (this.els.levelButtons) {
        this.els.levelButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.level) === levelNum));
      }
      const pz = this.planisphere.getPuzzleStatus();
      this.planisphere.triggerVent(this.particles);
      this.audio.playSonarPing(0.9);
      this.showToast(`Level ${pz.levelRoman} · Align ${pz.alpha.name} (α) & ${pz.beta.name} (β)`);
    }

    restartLevel1() {
      this.selectLevel(1);
    }

    showLevelComplete(elapsedSec) {
      if (!this.els.levelCompleteOverlay) return;
      const pz = this.planisphere.getPuzzleStatus();
      const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const secs = String(Math.floor(elapsedSec % 60)).padStart(2, '0');
      if (this.els.completeBadgeText) this.els.completeBadgeText.textContent = `LEVEL ${pz.levelRoman} COMPLETE`;
      if (this.els.completeTitle) this.els.completeTitle.textContent = `${pz.portalName} Opened`;
      if (this.els.completeDesc) {
        this.els.completeDesc.textContent = pz.hasNextLevel
          ? `All ${pz.totalSteps * 4} constellation targets locked across all 4 nodes. Advance to the next sequence or inspect the portal.`
          : 'All 4 star-wheel nodes harmonized across every sequence! The Astral Crown Super-Gate stands open.';
      }
      if (this.els.completeTime) this.els.completeTime.textContent = `${mins}:${secs}`;
      if (this.els.completeTargets) this.els.completeTargets.textContent = `${pz.totalSteps * pz.nodeCount} / ${pz.totalSteps * pz.nodeCount}`;
      if (this.els.completePortal) this.els.completePortal.textContent = `TIER ${pz.portalTier}`;
      if (this.els.nextLevelBtn) this.els.nextLevelBtn.style.display = pz.hasNextLevel ? 'inline-flex' : 'none';
      this.els.levelCompleteOverlay.classList.add('visible');
      this.els.levelCompleteOverlay.setAttribute('aria-hidden', 'false');
    }

    hideLevelComplete() {
      if (!this.els.levelCompleteOverlay) return;
      this.els.levelCompleteOverlay.classList.remove('visible');
      this.els.levelCompleteOverlay.setAttribute('aria-hidden', 'true');
    }

    computeFinalScore() {
      const pz = this.planisphere.getPuzzleStatus();
      const pi = this.planisphere.getPressureInfo();
      const targetPts = pz.totalSteps * pz.nodeCount * 250;
      const timePts = Math.round(Math.max(0, this.timeRemaining) * 35);
      const pressurePts = pi.peakPct < 80 ? 3500 : pi.peakPct < 90 ? 2000 : 800;
      const effPts = Math.max(0, 1500 - this.planisphere.movesCount * 15);
      const total = targetPts + timePts + pressurePts + effPts;
      const rank = total >= 11500 ? 'S+ · SOVEREIGN' : total >= 9500 ? 'S · NAVIGATOR' : total >= 7500 ? 'A · ASTRONOMER' : 'B · EXPLORER';
      return { total, rank };
    }

    showVictoryScreen() {
      if (!this.els.victoryScreen) return;
      const pz = this.planisphere.getPuzzleStatus();
      const pi = this.planisphere.getPressureInfo();
      const { total, rank } = this.computeFinalScore();
      const tSec = Math.ceil(Math.max(0, this.timeRemaining));
      const mm = String(Math.floor(tSec / 60)).padStart(2, '0');
      const ss = String(tSec % 60).padStart(2, '0');
      if (this.els.finalScoreValue) this.els.finalScoreValue.textContent = total.toLocaleString('en-US');
      if (this.els.finalRankBadge) this.els.finalRankBadge.textContent = rank;
      if (this.els.vicTimeLeft) this.els.vicTimeLeft.textContent = `${mm}:${ss}`;
      if (this.els.vicPeakPress) this.els.vicPeakPress.textContent = `${pi.peakPct}%`;
      if (this.els.vicTargets) this.els.vicTargets.textContent = `${pz.totalSteps * pz.nodeCount} / ${pz.totalSteps * pz.nodeCount}`;
      this.els.victoryScreen.classList.add('visible');
      this.els.victoryScreen.setAttribute('aria-hidden', 'false');
    }

    hideVictoryScreen() {
      if (!this.els.victoryScreen) return;
      this.els.victoryScreen.classList.remove('visible');
      this.els.victoryScreen.setAttribute('aria-hidden', 'true');
    }

    showChallengeFailed() {
      if (!this.els.challengeFailedOverlay) return;
      const pz = this.planisphere.getPuzzleStatus();
      const pi = this.planisphere.getPressureInfo();
      const locked = this.planisphere.completedConstellations.reduce((s, arr) => s + arr.length, 0);
      const isTimeout = this.failureReason === 'timeout';
      if (this.els.failBadgeText) this.els.failBadgeText.textContent = isTimeout ? 'PORTAL WINDOW CLOSED' : 'CRITICAL OVERPRESSURE';
      if (this.els.failTitle) this.els.failTitle.textContent = isTimeout ? 'Countdown Expired' : 'Chamber Ruptured';
      if (this.els.failDesc) {
        this.els.failDesc.textContent = isTimeout
          ? 'The sky portal alignment window closed before all constellations locked. Keep pressure safe and try again.'
          : 'Central pressure remained in the Critical Zone too long, destabilizing the star-wheel housing. Vent or drain ballast early to stay in Safe pressure.';
      }
      if (this.els.failLevel) this.els.failLevel.textContent = `LEVEL ${pz.levelRoman}`;
      if (this.els.failTargets) this.els.failTargets.textContent = `${locked} / ${pz.totalSteps * pz.nodeCount}`;
      if (this.els.failPeak) this.els.failPeak.textContent = `${pi.peakPct}%`;
      this.els.challengeFailedOverlay.classList.add('visible');
      this.els.challengeFailedOverlay.setAttribute('aria-hidden', 'false');
    }

    hideChallengeFailed() {
      if (!this.els.challengeFailedOverlay) return;
      this.els.challengeFailedOverlay.classList.remove('visible');
      this.els.challengeFailedOverlay.setAttribute('aria-hidden', 'true');
    }

    returnToTitle() {
      clearTimeout(this.completeTimer);
      clearTimeout(this.failTimer);
      this.shakeTime = 0;
      this.hideLevelComplete();
      this.hideChallengeFailed();
      this.hideVictoryScreen();
      this.hidePressureTutorial();
      this.lightTransform = 0;
      if (this.els.skyLightTransform) this.els.skyLightTransform.classList.remove('active');
      if (this.els.pressureAlertVignette) {
        this.els.pressureAlertVignette.classList.remove('warning', 'critical');
      }
      this.mode = 'title';
      this.targetZoom = 0.94;
      this.planisphere.pointerUp();
      this.els.body.classList.remove('mode-playing', 'dragging-ring', 'hovering-ring');
      this.els.body.classList.add('mode-title');
      this.els.gameHud.setAttribute('aria-hidden', 'true');
    }

    triggerSonar() {
      this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
      this.audio.playSonarPing(1.0);
    }

    equalizeChambers() {
      const avg = this.planisphere.equalizeBallast(this.particles);
      this._syncBallastUI();
      this.audio.playBallastVent();
      this.showToast(`Ballast Chambers Equalized · ${Math.round(avg * 100)}%`);
    }

    _syncBallastUI() {
      const b = this.planisphere.getBallastInfo();
      if (this.els.ballastSlider) this.els.ballastSlider.value = String(b.avgPct);
      if (this.els.ballastTrimLabel) this.els.ballastTrimLabel.textContent = `${b.avgPct}%`;
      if (this.els.ballastAlphaTag) this.els.ballastAlphaTag.textContent = `α ${b.alphaPct}%`;
      if (this.els.ballastBetaTag) this.els.ballastBetaTag.textContent = `β ${b.betaPct}%`;
    }

    triggerVent() {
      this.planisphere.triggerVent(this.particles);
      this.audio.playBallastVent();
      this.showToast('Ballast Chambers Venting');
    }

    showToast(text) {
      const el = this.els.statusToast;
      if (!el) return;
      el.textContent = text;
      el.classList.add('visible');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        el.classList.remove('visible');
      }, 2600);
    }

    _loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;
      this.time += dt;

      this._update(dt);
      this._render();
      this._renderRadar();

      requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
      // Gentle responsive parallax
      const targetPx = (this.pointer.active ? -this.pointer.nx : Math.sin(this.time * 0.2) * 0.12) * 14;
      const targetPy = (this.pointer.active ? -this.pointer.ny : Math.cos(this.time * 0.18) * 0.12) * 10;
      this.parallax.x += (targetPx - this.parallax.x) * Math.min(1, dt * 3.2);
      this.parallax.y += (targetPy - this.parallax.y) * Math.min(1, dt * 3.2);

      this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 2.4);

      // Smooth rapid dash interpolation + cooldown + afterimage ghost trail
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      if (this.els.evadeBtn) {
        this.els.evadeBtn.classList.toggle('cooling', this.dashCooldown > 0);
      }

      const glideRate = this.dashTimer > 0 ? 11.5 : 4.8;
      const prevCx = this.planisphere.cx;
      const prevCy = this.planisphere.cy;
      this.panOffset.x += (this.targetPanOffset.x - this.panOffset.x) * Math.min(1, dt * glideRate);
      this.panOffset.y += (this.targetPanOffset.y - this.panOffset.y) * Math.min(1, dt * glideRate);

      if (this.dashTimer > 0) {
        this.dashTimer = Math.max(0, this.dashTimer - dt);
        this.ghostTrail.push({ x: prevCx, y: prevCy, r: this.planisphere.hubRadius * 1.15, alpha: 0.42 });
        if (this.ghostTrail.length > 10) this.ghostTrail.shift();
        if (Math.random() < 0.75) {
          this.particles.spawnBubbleBurst(prevCx, prevCy, 3, 28, 1.1);
        }
      }
      for (let i = this.ghostTrail.length - 1; i >= 0; i--) {
        this.ghostTrail[i].alpha -= dt * 1.35;
        if (this.ghostTrail[i].alpha <= 0) this.ghostTrail.splice(i, 1);
      }

      // Position four-node planisphere centered + smooth player pan offset
      const ballastOffset = (this.planisphere.ballastLevel - 0.5) * 18;
      const bob = Math.sin(this.time * 0.85) * 4.5;
      const cx = this.width * 0.5 + this.parallax.x * 0.35 + (this.mode === 'playing' ? this.panOffset.x : 0);
      const cy = this.height * (this.mode === 'title' ? 0.50 : 0.465) + this.parallax.y * 0.35 + bob + ballastOffset + (this.mode === 'playing' ? this.panOffset.y : 0);
      this.planisphere.setLayout(cx, cy, this.width, this.height, this.zoom);

      // Update active crushing depth gradients & measure compression on Hub / Nodes
      this.depthWaves.update(dt, this.time, this.mode === 'playing', this.planisphere.levelIndex, this.planisphere.puzzleSolved, this.planisphere.failed);
      const waveExp = this.depthWaves.computeExposure(this.planisphere);
      this.planisphere.waveExposure = this.mode === 'playing' ? waveExp.level : 0;

      if (this.mode === 'playing' && !this.planisphere.failed && !this.planisphere.puzzleSolved) {
        if (waveExp.zone === 'crushing' && this.prevWaveZone !== 'crushing') {
          this.audio.playPressureAlert();
          this.showToast('⚠ Crushing Depth Wave! Click open water or Shift+Arrows to evade');
        }
        this.prevWaveZone = waveExp.zone;
        if (this.els.waveStatusPill) {
          this.els.waveStatusPill.textContent = waveExp.zone === 'crushing' ? 'CRUSHING!' : waveExp.zone === 'warning' ? 'PROXIMITY' : 'CLEAR';
          this.els.waveStatusPill.className = `wave-pill ${waveExp.zone}`;
        }
      } else if (this.els.waveStatusPill) {
        this.els.waveStatusPill.textContent = 'CLEAR';
        this.els.waveStatusPill.className = 'wave-pill clear';
      }

      // Smooth repositioning via Shift+Arrows to evade incoming crushing depth gradients
      if (this.mode === 'playing' && !this.planisphere.failed && this.keys.size > 0) {
        const fine = this.keys.has('shift') ? 0.35 : 1.0;

        if (this.keys.has('shift')) {
          const moveSpeed = 300;
          const mx = (this.keys.has('arrowright') ? 1 : 0) - (this.keys.has('arrowleft') ? 1 : 0);
          const my = (this.keys.has('arrowdown') ? 1 : 0) - (this.keys.has('arrowup') ? 1 : 0);
          if (mx !== 0 || my !== 0) {
            const maxX = Math.max(90, this.width * 0.30);
            const maxY = Math.max(60, this.height * 0.21);
            this.targetPanOffset.x = Math.max(-maxX, Math.min(maxX, this.targetPanOffset.x + mx * moveSpeed * dt));
            this.targetPanOffset.y = Math.max(-maxY, Math.min(maxY, this.targetPanOffset.y + my * moveSpeed * dt));
          }
        }

        // Node α dedicated keys: Q/E (star-wheel), Z/X (horizon mask)
        const aWheelDir = (this.keys.has('e') ? 1 : 0) - (this.keys.has('q') ? 1 : 0);
        const aMaskDir = (this.keys.has('x') ? 1 : 0) - (this.keys.has('z') ? 1 : 0);
        if (aWheelDir !== 0) this.planisphere.rotateNodeContinuous(0, aWheelDir, dt, 'wheel', fine);
        if (aMaskDir !== 0) this.planisphere.rotateNodeContinuous(0, aMaskDir, dt, 'mask', fine);

        // Node β dedicated keys: J/L (star-wheel), ,/. (horizon mask)
        const bWheelDir = (this.keys.has('l') ? 1 : 0) - (this.keys.has('j') ? 1 : 0);
        const bMaskDir = (this.keys.has('.') ? 1 : 0) - (this.keys.has(',') ? 1 : 0);
        if (bWheelDir !== 0) this.planisphere.rotateNodeContinuous(1, bWheelDir, dt, 'wheel', fine);
        if (bMaskDir !== 0) this.planisphere.rotateNodeContinuous(1, bMaskDir, dt, 'mask', fine);

        // Node γ dedicated keys: U/O (star-wheel)
        const gWheelDir = (this.keys.has('o') ? 1 : 0) - (this.keys.has('u') ? 1 : 0);
        if (gWheelDir !== 0) this.planisphere.rotateNodeContinuous(2, gWheelDir, dt, this.planisphere.controlLayer, fine);

        // Node δ dedicated keys: [/]
        const dWheelDir = (this.keys.has(']') ? 1 : 0) - (this.keys.has('[') ? 1 : 0);
        if (dWheelDir !== 0) this.planisphere.rotateNodeContinuous(3, dWheelDir, dt, this.planisphere.controlLayer, fine);

        // Node ε dedicated keys (Final Chamber 5th node): Y/H
        const eWheelDir = (this.keys.has('h') ? 1 : 0) - (this.keys.has('y') ? 1 : 0);
        if (eWheelDir !== 0 && this.planisphere.activeNodeCount === 5) {
          this.planisphere.rotateNodeContinuous(4, eWheelDir, dt, this.planisphere.controlLayer, fine);
        }

        // Selected target arrow controls (when NOT gliding with Shift+Arrows)
        const arrowDir = this.keys.has('shift') ? 0 : (this.keys.has('arrowright') ? 1 : 0) - (this.keys.has('arrowleft') ? 1 : 0);
        const maskArrowDir = this.keys.has('shift') ? 0 : (this.keys.has('arrowup') ? 1 : 0) - (this.keys.has('arrowdown') ? 1 : 0);
        const sel = this.planisphere.selectedTarget;
        const selIdx = { alpha: 0, beta: 1, gamma: 2, delta: 3, epsilon: 4 }[sel];
        if (arrowDir !== 0) {
          if (sel === 'hub') this.planisphere.rotateHubContinuous(arrowDir, dt, fine);
          else if (selIdx !== undefined) this.planisphere.rotateNodeContinuous(selIdx, arrowDir, dt, this.planisphere.controlLayer, fine);
        }
        if (maskArrowDir !== 0 && selIdx !== undefined) {
          this.planisphere.rotateNodeContinuous(selIdx, maskArrowDir, dt, 'mask', fine);
        }
      }

      // Update moving underwater hazards (pressure currents, electrical zones, drifting mines)
      const haz = this.hazards.update(dt, this.time, this.mode === 'playing', this.planisphere, this.planisphere.puzzleSolved, this.planisphere.failed);
      if (this.mode === 'playing' && !this.planisphere.failed && !this.planisphere.puzzleSolved) {
        if (haz.pushX !== 0 || haz.pushY !== 0) {
          const maxX = Math.max(90, this.width * 0.30);
          const maxY = Math.max(70, this.height * 0.26);
          this.targetPanOffset.x = Math.max(-maxX, Math.min(maxX, this.targetPanOffset.x + haz.pushX));
          this.targetPanOffset.y = Math.max(-maxY, Math.min(maxY, this.targetPanOffset.y + haz.pushY));
        }
        if (haz.pressureAdd > 0) {
          this.planisphere.pressureSurge = Math.min(0.45, this.planisphere.pressureSurge + haz.pressureAdd);
        }
        haz.joltNodes.forEach((ni) => {
          if (!this.planisphere.nodeLockState[ni]) {
            this.planisphere.nodes[ni].targetWheelAngle += (Math.sin(this.time * 21 + ni) * 0.35) * dt;
          }
        });
        if (haz.hit) {
          this.audio.playHazardHit(haz.hit.kind);
          this.particles.spawnBubbleBurst(haz.hit.x, haz.hit.y, haz.hit.kind === 'obstacle' ? 14 : 8, 22, 1.25);
          if (haz.hit.kind === 'obstacle') {
            this.shakeTime = Math.max(this.shakeTime, 0.32);
            this.showToast('Mine Impact · +Pressure Shock! Shift Away');
          } else if (haz.hit.kind === 'electric') {
            this.showToast('⚡ Voltaic Zone · Wheel Interference! Reposition');
          } else {
            this.showToast('Pressure Current Pushing Planisphere!');
          }
        }
        if (this.els.hazardStatusPill) {
          const label = haz.alert === 'electric' ? 'VOLTAIC!' : haz.alert === 'obstacle' ? 'IMPACT!' : haz.alert === 'current' ? 'CURRENT' : 'CLEAR';
          const cls = haz.alert === 'electric' ? 'electric' : haz.alert === 'obstacle' ? 'crushing' : haz.alert === 'current' ? 'current' : 'clear';
          this.els.hazardStatusPill.textContent = label;
          this.els.hazardStatusPill.className = `wave-pill ${cls}`;
        }
      } else if (this.els.hazardStatusPill) {
        this.els.hazardStatusPill.textContent = 'CLEAR';
        this.els.hazardStatusPill.className = 'wave-pill clear';
      }

      // Update Ancient Mechanical Guardian inside the Final Nautilus Sanctum
      const guardianActive = this.mode === 'playing' && this.planisphere.activeNodeCount === 5;
      if (this.guardian) {
        const gr = this.guardian.update(dt, this.time, guardianActive, this.planisphere, this.planisphere.puzzleSolved, this.planisphere.failed);
        if (guardianActive && !this.planisphere.puzzleSolved && !this.planisphere.failed) {
          if (gr.pressureAdd > 0) {
            this.planisphere.pressureSurge = Math.min(0.45, this.planisphere.pressureSurge + gr.pressureAdd);
          }
          if (gr.jolt) {
            this.shakeTime = Math.max(this.shakeTime, 0.42);
            this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy, 18, 80, 1.4);
          }
          if (gr.event) {
            if (gr.event.type === 'charge') {
              this.audio.playGuardianHorn();
              this.showToast(gr.event.kind === 'pulse' ? '⚠ Guardian Charging Pressure Pulse! Ready Vent (V)' : '⚠ Guardian Charging Surge Beam! Evade (F)');
            } else if (gr.event.type === 'fire' && gr.event.kind === 'pulse') {
              this.audio.playHazardHit('obstacle');
            }
          }
        }
      }

      // Smooth underwater lighting transformation once Final Sanctum is completed
      if (this.mode === 'playing' && this.planisphere.levelIndex === 5 && this.planisphere.puzzleSolved) {
        this.lightTransform = Math.min(1, this.lightTransform + dt * 0.45);
      } else {
        this.lightTransform = Math.max(0, this.lightTransform - dt * 1.2);
      }

      // Update subsystems
      this.env.update(dt);
      const pState = this.planisphere.update(dt, this.time, this.mode === 'playing', this.pointer, this.particles);
      this.particles.update(dt, this.time, this.pointer, this.env.getVentPositions());

      // Live countdown timer ticks while active (pressure management stays active!)
      if (this.mode === 'playing' && !this.planisphere.puzzleSolved && !this.planisphere.failed) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        const curSec = Math.ceil(this.timeRemaining);
        if (curSec < this.lastTickSec) {
          this.lastTickSec = curSec;
          if (curSec <= 10 && curSec > 0) {
            this.audio.playCountdownTick(curSec <= 5);
          }
          if (curSec === 10) {
            this.showToast('⚠ 10 Seconds Remaining · Lock Constellations!');
          }
        }
        if (this.timeRemaining <= 0) {
          this.failureReason = 'timeout';
          this.planisphere.triggerFailure();
          this.keys.clear();
          this.shakeTime = 1.1;
          this.audio.playChamberFailure();
          this.planisphere.triggerVent(this.particles);
          this.showToast('⚠ Portal Window Closed · Time Expired!');
          clearTimeout(this.failTimer);
          this.failTimer = setTimeout(() => {
            if (this.mode === 'playing' && this.planisphere.failed) this.showChallengeFailed();
          }, 950);
        }
        this._updateCountdownUI();
      }

      if (pState.justFailed && this.mode === 'playing') {
        this.failureReason = 'pressure';
        this.keys.clear();
        this.shakeTime = 1.15;
        this.audio.playChamberFailure();
        this.planisphere.triggerVent(this.particles);
        this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy, 38, 120, 1.75);
        this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        this.showToast('⚠ CRITICAL OVERPRESSURE · Chamber Ruptured!');
        clearTimeout(this.failTimer);
        this.failTimer = setTimeout(() => {
          if (this.mode === 'playing' && this.planisphere.failed) {
            this.showChallengeFailed();
          }
        }, 1050);
      }

      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }

      if (pState.enteredCritical && this.mode === 'playing') {
        this.audio.playPressureAlert();
        this.showToast('⚠ CRITICAL PRESSURE · Planisphere Unstable! Press V to Vent');
      } else if (pState.enteredWarning && this.mode === 'playing') {
        this.showToast('Pressure Warning · Lower Ballast Trim or Vent (V)');
      }

      if (pState.detentCrossed !== null && this.mode === 'playing') {
        this.audio.playGearTick(pState.detentCrossed === 0 ? 0.88 : 1.12);
      }

      if (pState.newlyLockedNode !== null && this.mode === 'playing') {
        const pzNow = this.planisphere.getPuzzleStatus();
        const nsInfo = pzNow.nodes[pState.newlyLockedNode];
        this.audio.playNodeLock(0.9 + pState.newlyLockedNode * 0.14);
        this.particles.spawnBubbleBurst(
          this.planisphere.nodes[pState.newlyLockedNode].x,
          this.planisphere.nodes[pState.newlyLockedNode].y,
          12, 42, 1.1
        );
        this.showToast(`${nsInfo.name} (${nsInfo.symbol}) Locked!`);
      }

      if (pState.advancedStep && this.mode === 'playing') {
        const pzNext = this.planisphere.getPuzzleStatus();
        const bonus = this.planisphere.levelIndex === 5 ? 20 : this.planisphere.levelIndex >= 4 ? 16 : this.planisphere.levelIndex === 3 ? 18 : 15;
        this.timeRemaining = Math.min(this.timeLimit, this.timeRemaining + bonus);
        this.lastTickSec = Math.ceil(this.timeRemaining);
        this._showTimeBonus(bonus);
        this.audio.playTimeBonus();
        this.audio.playAlignmentChime();
        this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy - 20, 18, 70, 1.3);
        const manualNode = pzNext.nodes.find((ns) => ns.autoMode === 'manual');
        const shiftHint = this.planisphere.levelIndex >= 4 && manualNode ? ` · Patterns Shifted! ${manualNode.symbol} MANUAL` : '';
        this.showToast(`Phase ${pzNext.stepIndex + 1}/${pzNext.totalSteps} (+${bonus}s)${shiftHint}`);
      }

      if (pState.justSolved) {
        const pzDone = this.planisphere.getPuzzleStatus();
        const elapsed = Math.max(0, this.time - this.levelStartTime);
        const isFinalVictory = this.planisphere.levelIndex === 5;
        if (isFinalVictory) {
          this.audio.playVictoryFanfare();
          if (this.guardian) this.guardian.pacify();
          if (this.els.skyLightTransform) this.els.skyLightTransform.classList.add('active');
        } else {
          this.audio.playPortalActivated();
        }
        this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        setTimeout(() => {
          this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        }, 420);
        if (pzDone.portalTier >= 2) {
          setTimeout(() => {
            this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
          }, 840);
        }
        this.planisphere.triggerVent(this.particles);
        this.particles.spawnBubbleBurst(this.planisphere.cx, this.planisphere.cy - 40, 32, 110, 1.6);
        this.showToast(isFinalVictory ? '✦ Sky Portal Opened · Guardian Pacified!' : `${pzDone.portalName} Activated!`);
        clearTimeout(this.completeTimer);
        this.completeTimer = setTimeout(() => {
          if (this.mode === 'playing' && this.planisphere.puzzleSolved) {
            if (isFinalVictory) this.showVictoryScreen();
            else this.showLevelComplete(elapsed);
          }
        }, isFinalVictory ? 1900 : 1450);
      }

      // Live HUD Telemetry
      this.displayDepth += (this.depth - this.displayDepth) * Math.min(1, dt * 4);
      if (this.mode === 'playing') {
        if (this.els.ballastAlphaTag) this.els.ballastAlphaTag.textContent = `α ${Math.round(this.planisphere.ballast[0] * 100)}%`;
        if (this.els.ballastBetaTag) this.els.ballastBetaTag.textContent = `β ${Math.round(this.planisphere.ballast[1] * 100)}%`;
        if (this.els.ballastTrimLabel) this.els.ballastTrimLabel.textContent = `${Math.round(this.planisphere.ballastLevel * 100)}%`;

        // Live Central Pressure Gauge telemetry + rising/falling surge arrow + environmental warning strobe
        const pInfo = this.planisphere.getPressureInfo();
        const trendArrow = pInfo.trend > 0 ? ' ▲' : pInfo.trend < 0 ? ' ▼' : '';
        if (this.els.pressureValue) this.els.pressureValue.textContent = `${pInfo.atm}${trendArrow}`;
        if (this.els.pressureAlertVignette) {
          this.els.pressureAlertVignette.classList.toggle('warning', !this.planisphere.puzzleSolved && pInfo.zone === 'warning');
          this.els.pressureAlertVignette.classList.toggle('critical', !this.planisphere.puzzleSolved && (pInfo.zone === 'critical' || this.planisphere.failed));
        }
        // Subtle hull tremor when pressure spikes high on advanced chambers
        if (!this.planisphere.puzzleSolved && pInfo.zone === 'critical' && !this.planisphere.failed) {
          this.shakeTime = Math.max(this.shakeTime, 0.08);
        }
        if (this.els.hullValue) {
          this.els.hullValue.textContent = `${pInfo.zone.toUpperCase()} · ${pInfo.pct}%`;
        }
        if (this.els.hullBarFill) {
          this.els.hullBarFill.style.width = `${pInfo.pct}%`;
          this.els.hullBarFill.classList.toggle('zone-safe', pInfo.zone === 'safe');
          this.els.hullBarFill.classList.toggle('zone-warning', pInfo.zone === 'warning');
          this.els.hullBarFill.classList.toggle('zone-critical', pInfo.zone === 'critical');
        }
        if (this.els.nodeAlphaReadout) this.els.nodeAlphaReadout.textContent = String(this.planisphere.getNodeDeg(0)).padStart(3, '0');
        if (this.els.nodeBetaReadout) this.els.nodeBetaReadout.textContent = String(this.planisphere.getNodeDeg(1)).padStart(3, '0');
        if (this.els.alignmentReadout) this.els.alignmentReadout.textContent = String(this.planisphere.getSyncDeltaDeg()).padStart(3, '0');

        if (this.els.alphaCtrl) this.els.alphaCtrl.classList.toggle('is-active', this.planisphere.selectedTarget === 'alpha');
        if (this.els.betaCtrl) this.els.betaCtrl.classList.toggle('is-active', this.planisphere.selectedTarget === 'beta');
        if (this.els.gammaCtrl) this.els.gammaCtrl.classList.toggle('is-active', this.planisphere.selectedTarget === 'gamma');
        if (this.els.deltaCtrl) this.els.deltaCtrl.classList.toggle('is-active', this.planisphere.selectedTarget === 'delta');
        if (this.els.hubCtrl) this.els.hubCtrl.classList.toggle('is-active', this.planisphere.selectedTarget === 'hub');

        // Update Multi-Level Sequence Objective HUD chips, dots & progress bar
        const pz = this.planisphere.getPuzzleStatus();
        if (this.els.objLevelTitle) this.els.objLevelTitle.textContent = `LEVEL ${pz.levelRoman} · ${pz.levelTitle}`;
        if (this.els.objPct) this.els.objPct.textContent = `${pz.progressPct}%`;
        if (this.els.objProgressFill) this.els.objProgressFill.style.width = `${pz.progressPct}%`;
        const applyChip = (el, markEl, nameEl, st, defaultGlyph) => {
          if (nameEl) nameEl.textContent = st.autoMode !== 'manual' && !st.locked ? `${st.name} [${st.autoLabel}]` : st.name;
          if (el) {
            el.classList.toggle('locked', st.locked);
            el.classList.toggle('is-auto', st.autoMode !== 'manual' && !st.locked);
          }
          if (markEl) markEl.textContent = st.locked ? '✓' : defaultGlyph;
        };
        applyChip(this.els.chipAlpha, this.els.chipAlphaMark, this.els.chipAlphaName, pz.alpha, '☉');
        applyChip(this.els.chipBeta, this.els.chipBetaMark, this.els.chipBetaName, pz.beta, '☾');
        applyChip(this.els.chipGamma, this.els.chipGammaMark, this.els.chipGammaName, pz.gamma, '✦');
        applyChip(this.els.chipDelta, this.els.chipDeltaMark, this.els.chipDeltaName, pz.delta, '❖');
        const isFiveNode = pz.nodeCount === 5;
        if (this.els.chipEpsilon) this.els.chipEpsilon.style.display = isFiveNode ? 'inline-flex' : 'none';
        if (this.els.epsilonCtrl) this.els.epsilonCtrl.style.display = isFiveNode ? 'inline-flex' : 'none';
        if (isFiveNode && pz.epsilon) {
          applyChip(this.els.chipEpsilon, this.els.chipEpsilonMark, this.els.chipEpsilonName, pz.epsilon, '✧');
        }
        if (this.els.epsilonCtrl) this.els.epsilonCtrl.classList.toggle('is-active', this.planisphere.selectedTarget === 'epsilon');
        if (this.els.objSeqDots) {
          const sig = `${pz.levelId}-${pz.stepIndex}-${pz.solved}`;
          if (this.els.objSeqDots.dataset.sig !== sig) {
            this.els.objSeqDots.dataset.sig = sig;
            this.els.objSeqDots.innerHTML = Array.from({ length: pz.totalSteps }, (_, i) => {
              const cls = pz.solved || i < pz.stepIndex ? 'done' : i === pz.stepIndex ? 'active' : '';
              return `<span class="seq-dot ${cls}">${pz.solved || i < pz.stepIndex ? '✓' : i + 1}</span>`;
            }).join('');
          }
        }

        if (this.planisphere.aligned) {
          this.els.zoneStatus.textContent = 'PORTAL';
          this.els.zoneStatus.classList.add('aligned');
        } else {
          this.els.zoneStatus.textContent = this.planisphere.ventTimer > 0 ? 'VENTING' : this.planisphere.coupled ? 'COUPLED' : 'SPLIT';
          this.els.zoneStatus.classList.remove('aligned');
        }
      }
    }

    _render() {
      const ctx = this.ctx;
      const px = this.parallax.x;
      const py = this.parallax.y;

      ctx.save();
      if (this.shakeTime > 0) {
        const s = this.shakeTime * 10;
        ctx.translate((Math.sin(this.time * 62) * s), (Math.cos(this.time * 55) * s * 0.8));
      }

      // Final Chamber: render monumental ancient Nautilus spiral cathedral architecture & Mechanical Guardian!
      if (this.mode === 'playing' && this.planisphere.activeNodeCount === 5 && this.finalChamber) {
        this.finalChamber.drawBackdrop(ctx, this.time, px, py);
        if (this.guardian) {
          this.guardian.draw(ctx, this.time, this.lightTransform);
        }
      } else {
        this.env.drawBackdrop(ctx, this.time, this.lightMode);
        this.env.drawGodRays(ctx, this.time, this.lightMode);
        this.env.drawFarArchitectureAndRidges(ctx, this.time, px, py);
        this.particles.drawPlumes(ctx);
        this.env.drawMachinery(ctx, this.time, px, py, this.planisphere);
      }
      this.particles.drawBubbles(ctx, 'far');
      this._drawSearchlights(ctx);

      // ACTIVE CRUSHING DEPTH GRADIENTS sweeping across different sections of the screen
      if (this.mode === 'playing') {
        this.depthWaves.draw(ctx, this.time);
      }

      // Afterimage ghost trail during rapid thruster repositioning
      if (this.mode === 'playing' && this.ghostTrail.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.ghostTrail.length; i++) {
          const g = this.ghostTrail[i];
          ctx.strokeStyle = `rgba(72, 245, 224, ${g.alpha * 0.55})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r * (0.9 + (1 - g.alpha) * 0.35), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // HERO CENTERPIECE: Four-Node Star-Wheel Planisphere & Central Pressure Hub
      this.planisphere.draw(ctx, this.time, this.lightMode, this.mode === 'playing');

      if (this.mode === 'playing') {
        this.depthWaves.drawExposureWarnings(ctx, this.planisphere, this.time);
        this.hazards.draw(ctx, this.time);
      }

      // LEVEL 1-3 REWARD: Glowing Sky Portal ascending above the central hub once solved
      if (this.mode === 'playing') {
        this.planisphere.drawSkyPortal(ctx, this.width, this.height, this.time);
        this.planisphere.drawFailureEffect(ctx, this.width, this.height, this.time);
      }

      this.particles.drawSonarWaves(ctx);
      this.env.drawForegroundTrench(ctx, this.time, px, py);
      this.particles.drawSpores(ctx, this.time, this.pointer, this.lightMode);
      this.particles.drawBubbles(ctx, 'near');

      if (this.mode === 'playing' && this.pointer.active) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const r = this.lightMode === 'flood' ? 210 : 135;
        const g = ctx.createRadialGradient(this.pointer.x, this.pointer.y, 0, this.pointer.x, this.pointer.y, r);
        g.addColorStop(0, `rgba(110, 240, 245, ${this.lightMode === 'flood' ? 0.14 : 0.08})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(this.pointer.x, this.pointer.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore(); // end shake transform
    }

    _drawSearchlights(ctx) {
      const w = this.width;
      const h = this.height;
      const alphaScale = this.lightMode === 'flood' ? 1.7 : this.lightMode === 'biolume' ? 0.7 : 1.0;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lAngle = -0.22 + Math.sin(this.time * 0.34) * 0.24;
      this._drawBeamCone(ctx, w * 0.245, h * 0.635, lAngle, w * 0.44, 0.22, 0.06 * alphaScale, '255, 212, 138');
      const rAngle = Math.PI + 0.22 + Math.cos(this.time * 0.28 + 1.2) * 0.22;
      this._drawBeamCone(ctx, w * 0.755, h * 0.635, rAngle, w * 0.44, 0.21, 0.065 * alphaScale, '88, 232, 242');
      ctx.restore();
    }

    _drawBeamCone(ctx, ox, oy, angle, length, spread, alpha, rgb) {
      const x1 = ox + Math.cos(angle - spread) * length;
      const y1 = oy + Math.sin(angle - spread) * length;
      const x2 = ox + Math.cos(angle + spread) * length;
      const y2 = oy + Math.sin(angle + spread) * length;
      const ex = ox + Math.cos(angle) * length;
      const ey = oy + Math.sin(angle) * length;

      const grad = ctx.createLinearGradient(ox, oy, ex, ey);
      grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
      grad.addColorStop(0.5, `rgba(${rgb}, ${alpha * 0.35})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
    }

    _renderRadar() {
      const ctx = this.radarCtx;
      if (!ctx || this.mode !== 'playing') return;
      const size = this.radarCanvas.width;
      const c = size / 2;
      const r = c - 4;

      ctx.clearRect(0, 0, size, size);

      const bg = ctx.createRadialGradient(c, c, 2, c, c, r);
      bg.addColorStop(0, '#072431');
      bg.addColorStop(1, '#020b12');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(56, 240, 226, 0.22)';
      ctx.lineWidth = 1;
      [0.34, 0.66, 0.96].forEach((f) => {
        ctx.beginPath();
        ctx.arc(c, c, r * f, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.moveTo(c - r, c);
      ctx.lineTo(c + r, c);
      ctx.moveTo(c, c - r);
      ctx.lineTo(c, c + r);
      ctx.stroke();

      const sweepAng = (this.time * 1.4) % (Math.PI * 2);
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(sweepAng);
      const grad = ctx.createLinearGradient(0, 0, r, 0);
      grad.addColorStop(0, 'rgba(56, 240, 226, 0.45)');
      grad.addColorStop(1, 'rgba(56, 240, 226, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -0.52, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(130, 255, 248, 0.9)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
      ctx.restore();

      // Blips matching all active interconnected star-wheel nodes (4 or 5!)
      const colors = ['#ffbf5c', '#38f0e2', '#c799ff', '#4ff59e', '#ff9ec7'];
      this.planisphere.getActiveNodes().forEach((n, i) => {
        const bx = c + Math.cos(n.wheelAngle) * r * (0.36 + i * 0.105);
        const by = c + Math.sin(n.wheelAngle) * r * (0.36 + i * 0.105);
        ctx.fillStyle = this.planisphere.nodeLockState[i] ? '#ffffff' : colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Center hub blip
      ctx.fillStyle = this.planisphere.aligned ? '#ffffff' : '#f2d499';
      ctx.beginPath();
      ctx.arc(c, c, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(218, 178, 108, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    ns.app = new NautilusApp();
  });
})(window.Nautilus = window.Nautilus || {});
