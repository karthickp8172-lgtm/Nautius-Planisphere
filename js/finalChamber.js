/* ==========================================================================
   NAUTILUS PLANISPHERE — Final Underwater Chamber Architecture
   Ancient Nautilus Sanctum: colossal logarithmic shell ribs, monumental
   mechanical buttresses, rotating cathedral flywheels, energy obelisks,
   suspended brass sconces, caustic floor bounce, and volumetric lighting.
   ========================================================================== */
(function (ns) {
  'use strict';

  class FinalNautilusChamber {
    constructor(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
    }

    resize(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
    }

    drawBackdrop(ctx, time, px, py) {
      const W = this.width;
      const H = this.height;
      const cx = W * 0.5 + px * 0.18;
      const cy = H * 0.48 + py * 0.14;
      const minD = Math.min(W, H);

      // 1. Rich glowing cathedral abyss gradient (deep sapphire-teal with warm golden crown glow)
      const bg = ctx.createRadialGradient(cx, H * 0.18, minD * 0.05, cx, H * 0.52, Math.max(W, H) * 0.85);
      bg.addColorStop(0, '#124e68');
      bg.addColorStop(0.28, '#0c354c');
      bg.addColorStop(0.62, '#072033');
      bg.addColorStop(1, '#041220');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 2. Massive Golden-Cyan Cathedral Dome Radiance
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const crown = ctx.createRadialGradient(cx, H * 0.04, 10, cx, H * 0.25, minD * 0.72);
      crown.addColorStop(0, 'rgba(255, 224, 152, 0.24)');
      crown.addColorStop(0.35, 'rgba(72, 232, 226, 0.16)');
      crown.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = crown;
      ctx.fillRect(0, 0, W, H);

      // Warm floor caustic reflection pool beneath the 5-node planisphere
      const floorGlow = ctx.createRadialGradient(cx, H * 0.94, 20, cx, H * 0.88, W * 0.44);
      floorGlow.addColorStop(0, 'rgba(84, 240, 226, 0.22)');
      floorGlow.addColorStop(0.45, 'rgba(255, 198, 108, 0.09)');
      floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, H * 0.5, W, H * 0.5);
      ctx.restore();

      // 3. Ancient Logarithmic Nautilus Shell Chamber Spiral & Septa Vault behind the machinery
      ctx.save();
      ctx.translate(cx, cy);
      this._drawNautilusSpiralVault(ctx, minD, time);
      ctx.restore();

      // 4. Colossal Counter-Rotating Cathedral Flywheel Ring behind the 5-node Planisphere
      ctx.save();
      ctx.translate(cx, cy);
      this._drawCathedralRingGear(ctx, minD * 0.49, 44, time * 0.035, 'rgba(218, 178, 108, 0.22)');
      this._drawCathedralRingGear(ctx, minD * 0.39, 32, -time * 0.055, 'rgba(68, 228, 222, 0.20)');
      ctx.restore();

      // 5. Flanking Ancient Nautilus Buttress Arches & Glowing Energy Obelisks
      this._drawSanctumPillars(ctx, W, H, time, px * 0.28, py * 0.22);

      // 6. Volumetric Golden & Cyan Light Shafts converging on the central Sanctum
      this._drawCathedralRays(ctx, W, H, cx, time);

      // 7. Suspended Ancient Brass Sconces / Lanterns
      this._drawSuspendedLantern(ctx, W * 0.22 + px * 0.4, H * 0.24 + py * 0.3, time, 0.4);
      this._drawSuspendedLantern(ctx, W * 0.78 + px * 0.4, H * 0.24 + py * 0.3, time, 2.2);
      this._drawSuspendedLantern(ctx, W * 0.14 + px * 0.5, H * 0.56 + py * 0.3, time, 4.1);
      this._drawSuspendedLantern(ctx, W * 0.86 + px * 0.5, H * 0.56 + py * 0.3, time, 5.3);
    }

    _drawNautilusSpiralVault(ctx, minD, time) {
      // Engraved golden-ratio nautilus spiral arms sweeping across the cathedral chamber
      ctx.save();
      for (let arm = 0; arm < 2; arm++) {
        ctx.save();
        ctx.rotate(arm * Math.PI + Math.sin(time * 0.08) * 0.03);
        ctx.strokeStyle = arm === 0 ? 'rgba(242, 204, 134, 0.22)' : 'rgba(66, 228, 222, 0.20)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        const maxTheta = Math.PI * 3.1;
        for (let i = 0; i <= 140; i++) {
          const t = (i / 140) * maxTheta;
          const r = minD * 0.065 * Math.exp(0.245 * t);
          const x = Math.cos(t) * r;
          const y = Math.sin(t) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Chamber septa cross-ribs along the spiral
        ctx.strokeStyle = arm === 0 ? 'rgba(218, 178, 108, 0.14)' : 'rgba(56, 210, 220, 0.13)';
        ctx.lineWidth = 1.6;
        for (let k = 2; k <= 14; k++) {
          const t = k * 0.62;
          const r = minD * 0.065 * Math.exp(0.245 * t);
          const rPrev = minD * 0.065 * Math.exp(0.245 * (t - 0.62));
          ctx.beginPath();
          ctx.moveTo(Math.cos(t) * r, Math.sin(t) * r);
          ctx.quadraticCurveTo(Math.cos(t - 0.35) * (r * 0.68), Math.sin(t - 0.35) * (r * 0.68), Math.cos(t - 0.62) * rPrev * 0.55, Math.sin(t - 0.62) * rPrev * 0.55);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    _drawCathedralRingGear(ctx, R, teeth, angle, strokeColor) {
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.0;

      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.90, 0, Math.PI * 2);
      ctx.stroke();

      const step = (Math.PI * 2) / teeth;
      ctx.fillStyle = strokeColor.replace(/0\.\d+\)/, '0.10)');
      for (let i = 0; i < teeth; i++) {
        const a = i * step;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(R * 0.98, -4, R * 0.05, 8);
        if (i % 4 === 0) {
          ctx.beginPath();
          ctx.moveTo(R * 0.72, 0);
          ctx.lineTo(R * 0.90, 0);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    _drawSanctumPillars(ctx, W, H, time, px, py) {
      ctx.save();
      ctx.translate(px, py);

      const pillars = [
        { x: W * 0.09, side: -1, col: '255, 198, 108' },
        { x: W * 0.20, side: -1, col: '199, 153, 255' },
        { x: W * 0.80, side: 1, col: '56, 240, 226' },
        { x: W * 0.91, side: 1, col: '79, 245, 158' }
      ];

      pillars.forEach((p, idx) => {
        const w = idx === 0 || idx === 3 ? 42 : 26;
        const grad = ctx.createLinearGradient(p.x - w / 2, 0, p.x + w / 2, 0);
        grad.addColorStop(0, '#071824');
        grad.addColorStop(0.35, '#1f444c');
        grad.addColorStop(0.65, '#4b3b24');
        grad.addColorStop(1, '#06131c');

        ctx.fillStyle = grad;
        ctx.fillRect(p.x - w / 2, 0, w, H);
        ctx.strokeStyle = 'rgba(224, 186, 118, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(p.x - w / 2, 0, w, H);

        // Animated ascending plasma energy conduit running up each obelisk pillar
        const pulse = 0.55 + 0.45 * Math.sin(time * 2.2 + idx * 1.4);
        ctx.strokeStyle = `rgba(${p.col}, ${0.52 * pulse})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([16, 22]);
        ctx.lineDashOffset = -time * 48;
        ctx.beginPath();
        ctx.moveTo(p.x, H);
        ctx.lineTo(p.x, 0);
        ctx.stroke();
        ctx.setLineDash([]);

        // Engraved brass collar bands
        [0.24, 0.5, 0.76].forEach((yf) => {
          ctx.fillStyle = '#5c4324';
          ctx.fillRect(p.x - w * 0.65, H * yf - 5, w * 1.3, 10);
          ctx.strokeStyle = 'rgba(244, 212, 150, 0.5)';
          ctx.strokeRect(p.x - w * 0.65, H * yf - 5, w * 1.3, 10);
        });
      });

      // Sweeping gothic-nautilus overhead stone arch linking left & right sanctum walls
      ctx.strokeStyle = 'rgba(22, 58, 72, 0.78)';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 1.05, Math.min(W, H) * 0.92, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(242, 204, 134, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 1.05, Math.min(W, H) * 0.92 - 12, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      ctx.restore();
    }

    _drawCathedralRays(ctx, W, H, cx, time) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rays = [
        { ox: cx - W * 0.16, spread: 0.12, rgb: '255, 214, 132', a: 0.065 },
        { ox: cx, spread: 0.18, rgb: '88, 240, 232', a: 0.085 },
        { ox: cx + W * 0.16, spread: 0.12, rgb: '199, 153, 255', a: 0.062 }
      ];
      rays.forEach((r, i) => {
        const sway = Math.sin(time * 0.25 + i * 1.6) * 28;
        const g = ctx.createLinearGradient(r.ox + sway, 0, r.ox + sway * 1.6, H * 0.92);
        g.addColorStop(0, `rgba(${r.rgb}, ${r.a})`);
        g.addColorStop(0.55, `rgba(${r.rgb}, ${r.a * 0.4})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(r.ox - W * 0.04 + sway, 0);
        ctx.lineTo(r.ox + W * 0.04 + sway, 0);
        ctx.lineTo(r.ox + W * r.spread + sway * 1.5, H * 0.96);
        ctx.lineTo(r.ox - W * r.spread + sway * 1.5, H * 0.96);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
    }

    _drawSuspendedLantern(ctx, x, y, time, phase) {
      const bob = Math.sin(time * 0.9 + phase) * 5;
      const ly = y + bob;
      const flicker = 0.85 + 0.15 * Math.sin(time * 2.8 + phase);

      // Suspension chain
      ctx.strokeStyle = 'rgba(130, 108, 72, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ly - 10);
      ctx.stroke();

      // Warm golden bathysphere sconce glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(x, ly, 2, x, ly, 76);
      glow.addColorStop(0, `rgba(255, 224, 152, ${0.46 * flicker})`);
      glow.addColorStop(0.42, `rgba(72, 232, 226, ${0.14 * flicker})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, ly, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Brass lantern cage
      ctx.fillStyle = '#4a351b';
      ctx.beginPath();
      ctx.arc(x, ly, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(244, 212, 150, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 240, 198, ${flicker})`;
      ctx.beginPath();
      ctx.arc(x, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ns.FinalNautilusChamber = FinalNautilusChamber;
})(window.Nautilus = window.Nautilus || {});
