/* ==========================================================================
   NAUTILUS PLANISPHERE — Main Engine Loop, Camera, Lighting & HUD Wiring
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

      this.depth = 4218;
      this.displayDepth = 4218;
      this.toastTimer = null;

      // Subsystems
      this.audio = new ns.AbyssalAudio();
      this.particles = new ns.ParticleSystem(this.width, this.height);
      this.env = new ns.AbyssalEnvironment(this.width, this.height);
      this.planisphere = new ns.ChamberBallastPlanisphere();

      this._cacheElements();
      this._handleResize();
      this._bindEvents();

      // Seed a graceful opening ambient bubble veil
      this.particles.spawnBubbleBurst(this.width * 0.5, this.height * 0.68, 18, 110, 0.85);

      this.lastFrame = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _cacheElements() {
      this.els = {
        body: document.body,
        titleScreen: document.getElementById('titleScreen'),
        startBtn: document.getElementById('startGameBtn'),
        titleAudioBtn: document.getElementById('titleAudioBtn'),
        gameHud: document.getElementById('gameHud'),
        sonarBtn: document.getElementById('sonarBtn'),
        ventBtn: document.getElementById('ventBtn'),
        audioToggleBtn: document.getElementById('audioToggleBtn'),
        menuBtn: document.getElementById('menuBtn'),
        ballastSlider: document.getElementById('ballastSlider'),
        ballastTrimLabel: document.getElementById('ballastTrimLabel'),
        ballastReadout: document.getElementById('ballastReadout'),
        depthValue: document.getElementById('depthValue'),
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
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._handleResize());

      // Start Game CTA
      this.els.startBtn.addEventListener('click', () => this.startGame());

      // Return to Title Screen
      this.els.menuBtn.addEventListener('click', () => this.returnToTitle());

      // Audio mute toggles
      const handleAudioToggle = () => {
        const muted = this.audio.toggleMute();
        this.els.body.classList.toggle('audio-muted', muted);
        this.showToast(muted ? 'Hydrophone Muted' : 'Hydrophone Active');
      };
      this.els.titleAudioBtn.addEventListener('click', handleAudioToggle);
      this.els.audioToggleBtn.addEventListener('click', handleAudioToggle);

      // Sonar Ping button
      this.els.sonarBtn.addEventListener('click', () => this.triggerSonar());

      // Vent Ballast button
      this.els.ventBtn.addEventListener('click', () => this.triggerVent());

      // Ballast trim slider
      this.els.ballastSlider.addEventListener('input', (e) => {
        const pct = Number(e.target.value);
        this.planisphere.setBallast(pct / 100);
        this.els.ballastTrimLabel.textContent = `${pct}%`;
        this.els.ballastReadout.textContent = `${pct}`;
        // Ballast subtly adjusts equilibrium depth around 4,218m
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

      // Ring rotation nudge buttons
      this.els.nudgeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const ringIdx = Number(btn.dataset.ring);
          const dir = Number(btn.dataset.dir);
          this.planisphere.nudgeRing(ringIdx, dir);
          this.audio.playGearTick(0.95 + ringIdx * 0.14);
        });
      });

      // Pointer tracking, ring dragging & sonar clicks
      this.canvas.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - rect.left;
        this.pointer.y = e.clientY - rect.top;
        this.pointer.nx = (this.pointer.x / Math.max(1, this.width)) * 2 - 1;
        this.pointer.ny = (this.pointer.y / Math.max(1, this.height)) * 2 - 1;
        this.pointer.active = true;

        if (this.mode === 'playing') {
          const hit = this.planisphere.pointerMove(this.pointer.x, this.pointer.y);
          this.els.body.classList.toggle('hovering-ring', hit !== -1);
          if (this.planisphere.draggingRing !== -1) {
            this.audio.playGearTick(1.0 + this.planisphere.draggingRing * 0.1);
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
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const res = this.planisphere.pointerDown(x, y);
        if (res.type === 'ring') {
          this.els.body.classList.add('dragging-ring');
          this.audio.playGearTick(1.1);
        } else if (res.type === 'ballast') {
          this.triggerVent();
        } else {
          // Clicking open abyss sends a subtle localized sonar ripple & bubble pop
          this.particles.triggerSonarWave(x, y, Math.min(this.width, this.height) * 0.48);
          this.particles.spawnBubbleBurst(x, y, 7, 10, 0.9);
          this.audio.playSonarPing(0.65);
        }
      });

      window.addEventListener('pointerup', () => {
        this.planisphere.pointerUp();
        this.els.body.classList.remove('dragging-ring');
      });

      // Keyboard controls
      window.addEventListener('keydown', (e) => {
        if (this.mode !== 'playing') {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (e.key === ' ') {
          e.preventDefault();
          this.triggerSonar();
        } else if (e.key === 'v' || e.key === 'V') {
          this.triggerVent();
        } else if (e.key === 'a' || e.key === 'A') {
          this.planisphere.alignAllRings();
          this.audio.playGearTick(1.3);
          this.showToast('Calibrating Planisphere Rings…');
        } else if (e.key === 'm' || e.key === 'M') {
          const muted = this.audio.toggleMute();
          this.els.body.classList.toggle('audio-muted', muted);
        } else if (e.key === 'Escape') {
          this.returnToTitle();
        }
      });
    }

    startGame() {
      if (this.mode === 'playing') return;
      this.mode = 'playing';
      this.targetZoom = 1.0;

      this.els.body.classList.remove('mode-title');
      this.els.body.classList.add('mode-playing');
      this.els.gameHud.setAttribute('aria-hidden', 'false');

      // Unlock optional procedural Web Audio soundscape
      this.audio.unlock();
      this.audio.playSonarPing(1.0);

      // Dramatic chamber awakening: ballast bubble burst + sonar wave
      setTimeout(() => {
        this.planisphere.triggerVent(this.particles);
        this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        this.audio.playBallastVent();
      }, 280);

      this.showToast('Planisphere Chamber Online · Drag Rings to Calibrate');
    }

    returnToTitle() {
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
      // Smooth parallax following cursor softly
      const targetPx = (this.pointer.active ? -this.pointer.nx : Math.sin(this.time * 0.2) * 0.15) * 18;
      const targetPy = (this.pointer.active ? -this.pointer.ny : Math.cos(this.time * 0.18) * 0.15) * 12;
      this.parallax.x += (targetPx - this.parallax.x) * Math.min(1, dt * 3.2);
      this.parallax.y += (targetPy - this.parallax.y) * Math.min(1, dt * 3.2);

      // Smooth camera zoom between Title Screen and Active Play
      this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 2.4);

      // Center planisphere position with subtle abyssal buoyancy bobbing
      const minDim = Math.min(this.width, this.height);
      const ballastOffset = (this.planisphere.ballastLevel - 0.5) * 28;
      const bob = Math.sin(this.time * 0.85) * 5.5;
      const planR = Math.max(115, Math.min(255, minDim * 0.295)) * this.zoom;
      const cx = this.width * 0.5 + this.parallax.x * 0.65;
      const cy = this.height * (this.mode === 'title' ? 0.505 : 0.465) + this.parallax.y * 0.65 + bob + ballastOffset;
      this.planisphere.setLayout(cx, cy, planR);

      // Update subsystems
      this.env.update(dt);
      const pState = this.planisphere.update(dt, this.time, this.mode === 'playing', this.pointer, this.particles);
      this.particles.update(dt, this.time, this.pointer, this.env.getVentPositions());

      if (pState.justAligned) {
        this.audio.playAlignmentChime();
        this.particles.triggerSonarWave(this.planisphere.cx, this.planisphere.cy);
        this.planisphere.triggerVent(this.particles);
        this.showToast('Meridian Lock Achieved · Planisphere Harmonized');
      }

      // Smooth HUD telemetry readout
      this.displayDepth += (this.depth - this.displayDepth) * Math.min(1, dt * 4);
      if (this.mode === 'playing') {
        const roundedDepth = Math.round(this.displayDepth);
        this.els.depthValue.textContent = roundedDepth.toLocaleString('en-US');
        this.els.pressureValue.textContent = String(Math.round(roundedDepth / 10));
        const alignDeg = this.planisphere.getAlignmentDeg();
        this.els.alignmentReadout.textContent = String(alignDeg).padStart(3, '0');

        if (this.planisphere.aligned) {
          this.els.zoneStatus.textContent = 'LOCKED';
          this.els.zoneStatus.classList.add('aligned');
        } else {
          this.els.zoneStatus.textContent = this.planisphere.ventTimer > 0 ? 'VENTING' : 'NOMINAL';
          this.els.zoneStatus.classList.remove('aligned');
        }
      }
    }

    _render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const px = this.parallax.x;
      const py = this.parallax.y;

      // Layer 1: Deep abyssal ocean gradient + caustic surface glow
      this.env.drawBackdrop(ctx, this.time, this.lightMode);

      // Layer 2: Volumetric god rays penetrating from above
      this.env.drawGodRays(ctx, this.time, this.lightMode);

      // Layer 3: Far sunken arches, cliffs & drifting jellyfish
      this.env.drawFarArchitectureAndRidges(ctx, this.time, px, py);

      // Layer 4: Thermal sediment plumes rising behind machinery
      this.particles.drawPlumes(ctx);

      // Layer 5: Midground ancient machinery (gears, conduits, pistons, chains, lamps)
      this.env.drawMachinery(ctx, this.time, px, py, this.planisphere);

      // Layer 6: Far bubbles floating behind the planisphere
      this.particles.drawBubbles(ctx, 'far');

      // Layer 7: Sweeping bathysphere searchlight beams
      this._drawSearchlights(ctx);

      // Layer 8: HERO — Central Chamber-Ballast Planisphere
      this.planisphere.draw(ctx, this.time, this.lightMode);

      // Layer 9: Expanding acoustic sonar waves
      this.particles.drawSonarWaves(ctx);

      // Layer 10: Foreground dark trench seabed, thermal vents & swaying bioluminescent flora
      this.env.drawForegroundTrench(ctx, this.time, px, py);

      // Layer 11: Glowing bioluminescent particles / marine snow
      this.particles.drawSpores(ctx, this.time, this.pointer, this.lightMode);

      // Layer 12: Near foreground bubbles + pressurized vent bursts
      this.particles.drawBubbles(ctx, 'near');

      // Layer 13: Subtle cursor illumination lamp during active play
      if (this.mode === 'playing' && this.pointer.active) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const r = this.lightMode === 'flood' ? 210 : 140;
        const g = ctx.createRadialGradient(this.pointer.x, this.pointer.y, 0, this.pointer.x, this.pointer.y, r);
        g.addColorStop(0, `rgba(110, 240, 245, ${this.lightMode === 'flood' ? 0.14 : 0.085})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(this.pointer.x, this.pointer.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawSearchlights(ctx) {
      const w = this.width;
      const h = this.height;
      const alphaScale = this.lightMode === 'flood' ? 1.8 : this.lightMode === 'biolume' ? 0.72 : 1.0;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Left sweeping spotlight from ancient bulkhead bay
      const lAngle = -0.22 + Math.sin(this.time * 0.34) * 0.24;
      this._drawBeamCone(ctx, w * 0.245, h * 0.635, lAngle, w * 0.44, 0.22, 0.065 * alphaScale, '255, 212, 138');

      // Right sweeping cyan inspection beam
      const rAngle = Math.PI + 0.22 + Math.cos(this.time * 0.28 + 1.2) * 0.22;
      this._drawBeamCone(ctx, w * 0.755, h * 0.635, rAngle, w * 0.44, 0.21, 0.068 * alphaScale, '88, 232, 242');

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

      // Background circle
      const bg = ctx.createRadialGradient(c, c, 2, c, c, r);
      bg.addColorStop(0, '#072431');
      bg.addColorStop(1, '#020b12');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();

      // Concentric range rings
      ctx.strokeStyle = 'rgba(56, 240, 226, 0.22)';
      ctx.lineWidth = 1;
      [0.34, 0.66, 0.96].forEach((f) => {
        ctx.beginPath();
        ctx.arc(c, c, r * f, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Crosshair axes
      ctx.beginPath();
      ctx.moveTo(c - r, c);
      ctx.lineTo(c + r, c);
      ctx.moveTo(c, c - r);
      ctx.lineTo(c, c + r);
      ctx.stroke();

      // Rotating sweep wedge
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

      // Echo blips synced softly to planisphere ring angles
      this.planisphere.rings.forEach((ring, i) => {
        const br = r * (0.34 + i * 0.24);
        const bx = c + Math.cos(ring.angle - Math.PI / 2) * br;
        const by = c + Math.sin(ring.angle - Math.PI / 2) * br;
        ctx.fillStyle = this.planisphere.aligned ? '#ffe399' : '#38f0e2';
        ctx.beginPath();
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Outer brass rim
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
