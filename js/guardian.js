/* ==========================================================================
   NAUTILUS PLANISPHERE — Ancient Mechanical Guardian ("LEVIATHAN CHRONOS")
   Colossal submerged brass-and-verdigris automaton hovering inside the Final
   Nautilus Sanctum. Telegraphs and triggers environmental pressure
   disturbances (shockwave pulses, surge beams, and vortex wakes) until the
   player aligns the final constellation and activates the Sky Portal.
   ========================================================================== */
(function (ns) {
  'use strict';

  class MechanicalGuardian {
    constructor(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      this.x = width * 0.5;
      this.y = height * 0.19;
      this.scale = 1;

      this.state = 'idle'; // 'idle' | 'charging' | 'firing' | 'pacified'
      this.attackTimer = 4.2;
      this.chargeProgress = 0;
      this.attackKind = 'pulse'; // 'pulse' | 'beam'
      this.attackCount = 0;
      this.fireTimer = 0;
      this.beamX = width * 0.5;
      this.pulseRings = [];
      this.pacifyProgress = 0;
    }

    resize(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
    }

    reset() {
      this.state = 'idle';
      this.attackTimer = 4.5;
      this.chargeProgress = 0;
      this.attackKind = 'pulse';
      this.attackCount = 0;
      this.fireTimer = 0;
      this.beamX = this.width * 0.5;
      this.pulseRings = [];
      this.pacifyProgress = 0;
    }

    pacify() {
      this.state = 'pacified';
      this.chargeProgress = 0;
      this.fireTimer = 0;
      this.pulseRings = [];
    }

    update(dt, time, isActive, planisphere, solved, failed) {
      const W = this.width;
      const H = this.height;
      this.x = W * 0.5 + Math.sin(time * 0.45) * Math.min(80, W * 0.06);
      this.y = H * 0.175 + Math.cos(time * 0.65) * 8;
      this.scale = Math.max(0.75, Math.min(1.25, Math.min(W, H) / 860));

      // Animate expanding guardian disturbance rings
      for (let i = this.pulseRings.length - 1; i >= 0; i--) {
        const pr = this.pulseRings[i];
        pr.r += pr.speed * dt;
        pr.alpha = Math.max(0, 1 - pr.r / pr.maxR);
        if (pr.r >= pr.maxR) this.pulseRings.splice(i, 1);
      }

      if (!isActive || failed) {
        return { event: null, pressureAdd: 0, jolt: false };
      }

      if (solved) {
        this.state = 'pacified';
        this.pacifyProgress = Math.min(1, this.pacifyProgress + dt * 0.6);
        return { event: null, pressureAdd: 0, jolt: false };
      }

      let event = null;
      let pressureAdd = 0;
      let jolt = false;

      if (this.state === 'idle') {
        this.attackTimer -= dt;
        if (this.attackTimer <= 0) {
          this.state = 'charging';
          this.chargeProgress = 0;
          this.attackKind = this.attackCount % 2 === 0 ? 'pulse' : 'beam';
          this.attackCount++;
          this.beamX = planisphere ? planisphere.cx : W * 0.5;
          event = { type: 'charge', kind: this.attackKind };
        }
      } else if (this.state === 'charging') {
        this.chargeProgress = Math.min(1, this.chargeProgress + dt / 1.45);
        if (this.chargeProgress >= 1) {
          this.state = 'firing';
          this.fireTimer = this.attackKind === 'pulse' ? 0.65 : 2.1;
          if (this.attackKind === 'pulse') {
            this.pulseRings.push({
              x: this.x,
              y: this.y + 18 * this.scale,
              r: 24,
              maxR: Math.hypot(W, H) * 0.78,
              speed: Math.max(420, W * 0.36),
              alpha: 0.95
            });
            pressureAdd += 0.12;
            jolt = true;
            event = { type: 'fire', kind: 'pulse' };
          } else {
            event = { type: 'fire', kind: 'beam' };
          }
        }
      } else if (this.state === 'firing') {
        this.fireTimer -= dt;
        if (this.attackKind === 'beam' && planisphere) {
          // Track gently toward planisphere so player can evade sideways cleanly!
          this.beamX += (planisphere.cx - this.beamX) * Math.min(1, dt * 0.95);
          if (Math.abs(planisphere.cx - this.beamX) < planisphere.hubRadius * 1.45) {
            pressureAdd += 0.18 * dt;
          }
        }
        if (this.fireTimer <= 0) {
          this.state = 'idle';
          this.chargeProgress = 0;
          this.attackTimer = 6.2;
        }
      }

      return { event, pressureAdd, jolt };
    }

    draw(ctx, time, lightTransform = 0) {
      const s = this.scale;
      const x = this.x;
      const y = this.y;
      const pacified = this.state === 'pacified';
      const charging = this.state === 'charging';
      const firing = this.state === 'firing';

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);

      // 1. Halo rotating ancient gear crown behind the Guardian
      ctx.save();
      ctx.rotate(time * (pacified ? 0.12 : charging ? 0.95 : 0.28));
      const crownR = 112;
      ctx.strokeStyle = pacified
        ? 'rgba(130, 255, 240, 0.42)'
        : charging || firing
          ? 'rgba(255, 92, 92, 0.52)'
          : 'rgba(226, 184, 112, 0.34)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, crownR, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = pacified
          ? 'rgba(160, 255, 244, 0.35)'
          : charging
            ? 'rgba(255, 110, 96, 0.48)'
            : 'rgba(202, 158, 92, 0.28)';
        ctx.fillRect(crownR - 4, -5, 16, 10);
        ctx.restore();
      }
      ctx.restore();

      // 2. Massive articulated brass pincer/turbine wings flanking the Guardian
      const wingSpread = pacified ? 0.42 : charging ? 0.28 * this.chargeProgress : firing ? 0.35 : Math.sin(time * 1.1) * 0.08;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(-0.18 + wingSpread);

        // Upper armored blade
        const wingGrad = ctx.createLinearGradient(25, -40, 175, 45);
        wingGrad.addColorStop(0, '#5a4224');
        wingGrad.addColorStop(0.5, '#2b4f52');
        wingGrad.addColorStop(1, '#12262e');
        ctx.fillStyle = wingGrad;
        ctx.beginPath();
        ctx.moveTo(48, -14);
        ctx.quadraticCurveTo(118, -58, 186, -12);
        ctx.quadraticCurveTo(138, 22, 62, 22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pacified ? '#9efcf4' : charging || firing ? '#ff7c78' : 'rgba(235, 196, 124, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Glowing turbine vane slit along each wing
        ctx.strokeStyle = pacified ? 'rgba(130, 255, 244, 0.7)' : charging ? 'rgba(255, 106, 98, 0.85)' : 'rgba(56, 240, 226, 0.45)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(76, -8);
        ctx.quadraticCurveTo(122, -26, 158, -8);
        ctx.stroke();
        ctx.restore();
      });

      // 3. Central Armored Nautilus Carapace Dome
      const dome = ctx.createRadialGradient(-18, -22, 12, 0, 0, 88);
      dome.addColorStop(0, pacified ? '#4c8e9c' : '#806238');
      dome.addColorStop(0.52, '#28454c');
      dome.addColorStop(1, '#0c1c26');
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(0, 4, 68, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(54, 42);
      ctx.quadraticCurveTo(0, 62, -54, 42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pacified ? '#a6fff6' : 'rgba(242, 206, 138, 0.68)';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Engraved golden Nautilus spiral crest across carapace forehead
      ctx.strokeStyle = pacified ? 'rgba(255, 240, 184, 0.75)' : 'rgba(235, 194, 122, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2.4;
        const r = 4 * Math.exp(0.32 * t);
        const sx = Math.cos(t) * r;
        const sy = -18 + Math.sin(t) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // 4. Cyclopean Optic Eye (calm teal/gold -> blazing crimson while charging -> serene starlight when pacified)
      const eyeColor = pacified ? '#e6fffd' : charging || firing ? '#ff4e52' : '#ffbe55';
      const eyeRgb = pacified ? '160, 255, 248' : charging || firing ? '255, 78, 82' : '255, 190, 85';
      const eyeGlowR = charging ? 34 + this.chargeProgress * 38 : firing ? 64 : 36;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const eg = ctx.createRadialGradient(0, 18, 2, 0, 18, eyeGlowR);
      eg.addColorStop(0, `rgba(${eyeRgb}, ${0.85 + lightTransform * 0.15})`);
      eg.addColorStop(0.5, `rgba(${eyeRgb}, 0.28)`);
      eg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(0, 18, eyeGlowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#08131c';
      ctx.beginPath();
      ctx.ellipse(0, 18, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = 2.0;
      ctx.stroke();

      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.arc(0, 18, charging ? 8 + this.chargeProgress * 5 : 9, 0, Math.PI * 2);
      ctx.fill();

      // Charging warning telegraph arc around eye
      if (charging) {
        ctx.strokeStyle = '#ff686c';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 18, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.chargeProgress);
        ctx.stroke();
      }

      // Compact nameplate tag above Guardian
      ctx.fillStyle = pacified ? 'rgba(200, 255, 250, 0.85)' : charging || firing ? '#ff9ea2' : 'rgba(244, 214, 154, 0.82)';
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        pacified ? 'GUARDIAN PACIFIED' : charging ? (this.attackKind === 'pulse' ? '⚠ PULSE CHARGING' : '⚠ SURGE BEAM CHARGING') : 'LEVIATHAN CHRONOS',
        0, -82
      );

      ctx.restore();

      // 5. Render active sweeping Pressure Surge Beam or expanding Disturbance Pulse Rings
      if (firing && this.attackKind === 'beam') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const bw = 96;
        const grad = ctx.createLinearGradient(this.beamX - bw / 2, 0, this.beamX + bw / 2, 0);
        grad.addColorStop(0, 'rgba(255, 68, 72, 0)');
        grad.addColorStop(0.5, 'rgba(255, 86, 86, 0.42)');
        grad.addColorStop(1, 'rgba(255, 68, 72, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(this.beamX - bw / 2, y + 20 * s, bw, this.height);

        ctx.strokeStyle = 'rgba(255, 210, 180, 0.85)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x, y + 20 * s);
        ctx.lineTo(this.beamX, this.height);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < this.pulseRings.length; i++) {
        const pr = this.pulseRings[i];
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255, 92, 96, ${pr.alpha * 0.72})`;
        ctx.lineWidth = 7 * pr.alpha + 2;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  ns.MechanicalGuardian = MechanicalGuardian;
})(window.Nautilus = window.Nautilus || {});
