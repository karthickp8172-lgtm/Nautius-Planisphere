/* ==========================================================================
   NAUTILUS PLANISPHERE — Moving Underwater Hazards
   Three distinct animated hazard families orbiting & sweeping the trench:
     1. Pressure Currents  — churning slipstream jets that push & compress
     2. Electrical Zones   — voltaic plasma orbs arcing sparks & jolting wheels
     3. Moving Obstacles   — rotating derelict spiked mines causing shockwaves
   ========================================================================== */
(function (ns) {
  'use strict';

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  class AbyssalHazards {
    constructor(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      this.currents = [];
      this.electricZones = [];
      this.obstacles = [];
      this.arcs = []; // live lightning bolts drawn between electric zone and hit node
      this.hitCooldown = 0;
      this.lastAlert = 'clear';
      this.currentLevel = 0;
      this.active = false;
    }

    resize(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
    }

    resetForLevel(levelIndex = 0) {
      this.currentLevel = levelIndex;
      this.currents = [];
      this.electricZones = [];
      this.obstacles = [];
      this.arcs = [];
      this.hitCooldown = 0;
      this.lastAlert = 'clear';
      this.active = true;

      const W = this.width;
      const H = this.height;

      // Level scaling: always readable, escalating across I -> II -> III -> ★
      const numCurrents = levelIndex >= 3 ? 2 : 1;
      const numElectric = levelIndex === 0 ? 0 : levelIndex === 1 ? 1 : 2;
      const numObstacles = levelIndex <= 1 ? 1 : 2;

      for (let i = 0; i < numCurrents; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        this.currents.push({
          x: dir > 0 ? -160 : W + 160,
          y: H * (i === 0 ? 0.28 : 0.72),
          w: Math.min(260, W * 0.21),
          h: 68,
          vx: dir * (78 + levelIndex * 14),
          vy: 0,
          phase: rand(0, Math.PI * 2),
          alpha: 0
        });
      }

      for (let i = 0; i < numElectric; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        this.electricZones.push({
          baseX: W * (0.5 + side * 0.30),
          baseY: H * (i % 2 === 0 ? 0.34 : 0.62),
          x: W * (0.5 + side * 0.34),
          y: H * 0.5,
          r: 42 + levelIndex * 4,
          ampX: Math.min(180, W * 0.14),
          ampY: Math.min(140, H * 0.16),
          freqX: 0.42 + i * 0.11 + levelIndex * 0.05,
          freqY: 0.58 + i * 0.09,
          phase: i * Math.PI + rand(0, 1.2),
          alpha: 0,
          sparkSeed: rand(0, 100)
        });
      }

      for (let i = 0; i < numObstacles; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        this.obstacles.push({
          x: W * (i === 0 ? 0.86 : 0.14),
          y: H * (i === 0 ? 0.62 : 0.26),
          r: 25 + (i % 2) * 5,
          vx: dir * (58 + levelIndex * 12),
          vy: (i % 2 === 0 ? -36 : 42) * (1 + levelIndex * 0.1),
          angle: rand(0, Math.PI * 2),
          rotSpeed: dir * (0.65 + rand(0, 0.35)),
          alpha: 0
        });
      }
    }

    update(dt, time, isPlaying, planisphere, solved, failed) {
      const W = this.width;
      const H = this.height;
      this.hitCooldown = Math.max(0, this.hitCooldown - dt);
      this.arcs = [];

      if (!isPlaying || solved || failed) {
        [...this.currents, ...this.electricZones, ...this.obstacles].forEach((h) => {
          h.alpha = Math.max(0, h.alpha - dt * 1.6);
        });
        this.lastAlert = 'clear';
        return { hit: null, pushX: 0, pushY: 0, pressureAdd: 0, joltNodes: [] };
      }

      // Smooth fade-in telegraph
      [...this.currents, ...this.electricZones, ...this.obstacles].forEach((h) => {
        h.alpha = Math.min(1, h.alpha + dt * 0.85);
      });

      // 1. Update Pressure Currents
      this.currents.forEach((c) => {
        c.phase += dt * 4.2;
        c.x += c.vx * dt;
        c.y += Math.sin(time * 0.8 + c.phase * 0.2) * 18 * dt;
        if (c.vx > 0 && c.x - c.w > W + 80) { c.x = -c.w - 60; c.y = rand(H * 0.2, H * 0.78); }
        if (c.vx < 0 && c.x + c.w < -80) { c.x = W + c.w + 60; c.y = rand(H * 0.2, H * 0.78); }
      });

      // 2. Update Electrical Energy Zones (smooth Lissajous patrol orbits)
      this.electricZones.forEach((ez) => {
        ez.x = ez.baseX + Math.sin(time * ez.freqX + ez.phase) * ez.ampX;
        ez.y = ez.baseY + Math.cos(time * ez.freqY + ez.phase) * ez.ampY;
        ez.sparkSeed += dt * 14;
      });

      // 3. Update Moving Obstacles (bouncing derelict spiked mines)
      const padX = 58;
      const padYTop = 128;
      const padYBot = 112;
      this.obstacles.forEach((ob) => {
        ob.x += ob.vx * dt;
        ob.y += ob.vy * dt;
        ob.angle += ob.rotSpeed * dt;
        if (ob.x < padX || ob.x > W - padX) { ob.vx *= -1; ob.x = Math.max(padX, Math.min(W - padX, ob.x)); }
        if (ob.y < padYTop || ob.y > H - padYBot) { ob.vy *= -1; ob.y = Math.max(padYTop, Math.min(H - padYBot, ob.y)); }
      });

      // 4. Collision / proximity checks against Planisphere Hub & 4 Nodes
      const pos = planisphere.getNodePositions();
      const targets = [
        { id: 'hub', idx: -1, x: pos.hub.x, y: pos.hub.y, r: pos.hub.r * 0.78 },
        { id: 'alpha', idx: 0, x: pos.alpha.x, y: pos.alpha.y, r: pos.alpha.r * 0.74 },
        { id: 'beta', idx: 1, x: pos.beta.x, y: pos.beta.y, r: pos.beta.r * 0.74 },
        { id: 'gamma', idx: 2, x: pos.gamma.x, y: pos.gamma.y, r: pos.gamma.r * 0.74 },
        { id: 'delta', idx: 3, x: pos.delta.x, y: pos.delta.y, r: pos.delta.r * 0.74 }
      ];

      let pushX = 0;
      let pushY = 0;
      let pressureAdd = 0;
      const joltNodes = [];
      let hitEvent = null;
      let alert = 'clear';

      // Check Pressure Currents
      for (const c of this.currents) {
        if (c.alpha < 0.45) continue;
        for (const tp of targets) {
          if (Math.abs(tp.x - c.x) < c.w * 0.5 + tp.r * 0.5 && Math.abs(tp.y - c.y) < c.h * 0.5 + tp.r * 0.5) {
            pushX += Math.sign(c.vx) * 95 * dt;
            pressureAdd += 0.14 * dt;
            alert = 'current';
            if (this.hitCooldown <= 0 && !hitEvent) {
              hitEvent = { kind: 'current', x: tp.x, y: tp.y };
              this.hitCooldown = 0.75;
            }
            break;
          }
        }
      }

      // Check Electrical Energy Zones
      for (const ez of this.electricZones) {
        if (ez.alpha < 0.45) continue;
        for (const tp of targets) {
          const d = Math.hypot(tp.x - ez.x, tp.y - ez.y);
          if (d < ez.r + tp.r * 0.72) {
            this.arcs.push({ x1: ez.x, y1: ez.y, x2: tp.x, y2: tp.y });
            pressureAdd += 0.24 * dt;
            alert = 'electric';
            if (tp.idx >= 0 && !joltNodes.includes(tp.idx)) joltNodes.push(tp.idx);
            if (this.hitCooldown <= 0 && !hitEvent) {
              hitEvent = { kind: 'electric', x: tp.x, y: tp.y };
              this.hitCooldown = 0.65;
            }
          }
        }
      }

      // Check Moving Obstacles (derelict mines)
      for (const ob of this.obstacles) {
        if (ob.alpha < 0.45) continue;
        for (const tp of targets) {
          const d = Math.hypot(tp.x - ob.x, tp.y - ob.y);
          if (d < ob.r + tp.r * 0.74) {
            const nx = (tp.x - ob.x) / Math.max(1, d);
            const ny = (tp.y - ob.y) / Math.max(1, d);
            pushX += nx * 165 * dt;
            pushY += ny * 165 * dt;
            // Bounce mine away too so it feels physically solid!
            ob.vx = -nx * Math.max(55, Math.abs(ob.vx));
            ob.vy = -ny * Math.max(42, Math.abs(ob.vy));
            alert = 'obstacle';
            if (this.hitCooldown <= 0 && !hitEvent) {
              pressureAdd += 0.14;
              hitEvent = { kind: 'obstacle', x: ob.x, y: ob.y };
              this.hitCooldown = 0.85;
            }
          }
        }
      }

      this.lastAlert = alert;
      return { hit: hitEvent, pushX, pushY, pressureAdd, joltNodes, alert };
    }

    draw(ctx, time) {
      // 1. Pressure Currents (swirling jet stream ribbons)
      this.currents.forEach((c) => {
        if (c.alpha <= 0.02) return;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.globalAlpha = c.alpha;

        const dir = c.vx >= 0 ? 1 : -1;
        const grad = ctx.createLinearGradient(-c.w / 2, 0, c.w / 2, 0);
        grad.addColorStop(0, 'rgba(30, 180, 210, 0)');
        grad.addColorStop(0.5, 'rgba(255, 92, 108, 0.28)');
        grad.addColorStop(1, 'rgba(30, 180, 210, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, c.w * 0.55, c.h * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        // Animated slipstream flow arcs
        for (let l = -2; l <= 2; l++) {
          const ly = l * (c.h * 0.19);
          ctx.strokeStyle = Math.abs(l) <= 1 ? 'rgba(255, 168, 174, 0.62)' : 'rgba(96, 232, 245, 0.48)';
          ctx.lineWidth = Math.abs(l) === 0 ? 2.2 : 1.3;
          ctx.beginPath();
          for (let s = 0; s <= 16; s++) {
            const t = s / 16;
            const px = (t - 0.5) * c.w;
            const py = ly + Math.sin(t * Math.PI * 3 - c.phase * dir) * 5;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        // Flow arrow label
        ctx.fillStyle = 'rgba(255, 200, 204, 0.85)';
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dir > 0 ? 'CURRENT ▶▶' : '◀◀ CURRENT', 0, -c.h * 0.58);
        ctx.restore();
      });

      // 2. Electrical Energy Zones (crackling voltaic plasma orbs)
      this.electricZones.forEach((ez) => {
        if (ez.alpha <= 0.02) return;
        ctx.save();
        ctx.translate(ez.x, ez.y);
        ctx.globalAlpha = ez.alpha;
        ctx.globalCompositeOperation = 'lighter';

        const pulse = 0.82 + 0.18 * Math.sin(time * 9 + ez.phase);
        const halo = ctx.createRadialGradient(0, 0, ez.r * 0.1, 0, 0, ez.r * 1.45);
        halo.addColorStop(0, `rgba(218, 245, 255, ${0.65 * pulse})`);
        halo.addColorStop(0.38, `rgba(98, 178, 255, ${0.38 * pulse})`);
        halo.addColorStop(0.72, `rgba(178, 96, 255, ${0.22 * pulse})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, ez.r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Danger ring
        ctx.strokeStyle = `rgba(130, 215, 255, ${0.72 * pulse})`;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -time * 40;
        ctx.beginPath();
        ctx.arc(0, 0, ez.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Crackling lightning bolts inside plasma zone
        ctx.strokeStyle = '#e8faff';
        ctx.lineWidth = 1.5;
        for (let b = 0; b < 4; b++) {
          const ang = (b * Math.PI) / 2 + ez.sparkSeed * 0.35;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang + 0.25) * ez.r * 0.45, Math.sin(ang + 0.25) * ez.r * 0.45);
          ctx.lineTo(Math.cos(ang - 0.15) * ez.r * 0.85, Math.sin(ang - 0.15) * ez.r * 0.85);
          ctx.stroke();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#c4ecff';
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡ VOLT ZONE', 0, -ez.r - 9);
        ctx.restore();
      });

      // Live lightning arcs jumping onto hit planisphere nodes
      if (this.arcs.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#c8f2ff';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = '#66bfff';
        ctx.shadowBlur = 12;
        this.arcs.forEach((arc) => {
          const mx = (arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 28;
          const my = (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 28;
          ctx.beginPath();
          ctx.moveTo(arc.x1, arc.y1);
          ctx.lineTo(mx, my);
          ctx.lineTo(arc.x2, arc.y2);
          ctx.stroke();
        });
        ctx.restore();
      }

      // 3. Moving Obstacles (derelict spiked abyssal sea mines)
      this.obstacles.forEach((ob) => {
        if (ob.alpha <= 0.02) return;
        ctx.save();
        ctx.translate(ob.x, ob.y);
        ctx.rotate(ob.angle);
        ctx.globalAlpha = ob.alpha;

        // Spikes
        ctx.fillStyle = '#3a2d24';
        ctx.strokeStyle = 'rgba(255, 174, 86, 0.55)';
        ctx.lineWidth = 1;
        for (let s = 0; s < 8; s++) {
          const a = (s * Math.PI * 2) / 8;
          ctx.save();
          ctx.rotate(a);
          ctx.beginPath();
          ctx.moveTo(ob.r * 0.72, -4.5);
          ctx.lineTo(ob.r * 1.18, 0);
          ctx.lineTo(ob.r * 0.72, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Heavy riveted iron hull sphere
        const body = ctx.createRadialGradient(-ob.r * 0.25, -ob.r * 0.25, 3, 0, 0, ob.r * 0.9);
        body.addColorStop(0, '#6a5b4a');
        body.addColorStop(0.55, '#2b2522');
        body.addColorStop(1, '#100d0c');
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(0, 0, ob.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(220, 174, 112, 0.58)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Blinking red/amber warning beacon core
        const blink = 0.5 + 0.5 * Math.sin(time * 7 + ob.r);
        ctx.fillStyle = `rgba(255, 76, 68, ${0.5 + 0.5 * blink})`;
        ctx.shadowColor = '#ff4c44';
        ctx.shadowBlur = 10 * blink;
        ctx.beginPath();
        ctx.arc(0, 0, ob.r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  }

  ns.AbyssalHazards = AbyssalHazards;
})(window.Nautilus = window.Nautilus || {});
