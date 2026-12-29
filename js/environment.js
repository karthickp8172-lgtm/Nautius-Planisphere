/* ==========================================================================
   NAUTILUS PLANISPHERE — Abyssal Trench Cliffs, Ancient Machinery & Fauna
   Draws rich multi-layered parallax silhouettes, submerged brass gears,
   ballast conduits, swaying chains, thermal vents, flora & jellyfish.
   ========================================================================== */
(function (ns) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class AbyssalEnvironment {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.jellyfish = [];
      this.flora = [];
      this.vents = [];
      this.rebuild(width, height);
    }

    rebuild(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      const rng = mulberry32(4218);

      // Left & right far cliff walls (normalized 0..1 coordinates)
      this.farRidge = this._buildSeabedProfile(rng, 22, 0.72, 0.88, 0.14);
      this.midLeftWall = this._buildCliffWall(rng, 'left', 0.24, 0.08);
      this.midRightWall = this._buildCliffWall(rng, 'right', 0.24, 0.08);
      this.foreLeftWall = this._buildCliffWall(rng, 'left', 0.135, 0.06);
      this.foreRightWall = this._buildCliffWall(rng, 'right', 0.135, 0.06);
      this.seabed = this._buildSeabedProfile(rng, 28, 0.84, 0.96, 0.055);

      // Thermal vents anchored along trench bottom flanks
      this.vents = [
        { x: width * 0.17, y: height * 0.90, strength: 1.0 },
        { x: width * 0.26, y: height * 0.925, strength: 0.75 },
        { x: width * 0.74, y: height * 0.92, strength: 0.85 },
        { x: width * 0.83, y: height * 0.895, strength: 1.05 }
      ];

      // Hanging mooring chains / cables
      this.chains = [
        { xFrac: 0.115, lengthFrac: 0.62, swayAmp: 0.012, phase: 0.4, links: 18 },
        { xFrac: 0.215, lengthFrac: 0.46, swayAmp: 0.015, phase: 2.1, links: 14 },
        { xFrac: 0.785, lengthFrac: 0.49, swayAmp: 0.013, phase: 1.2, links: 15 },
        { xFrac: 0.89, lengthFrac: 0.64, swayAmp: 0.011, phase: 3.4, links: 19 }
      ];

      // Bioluminescent coral/tube flora perched along rocky flanks
      this.flora = [];
      const floraSpecs = [
        { xFrac: 0.065, yFrac: 0.76, count: 5, scale: 1.05, hue: 175 },
        { xFrac: 0.145, yFrac: 0.885, count: 6, scale: 0.95, hue: 188 },
        { xFrac: 0.24, yFrac: 0.91, count: 4, scale: 0.8, hue: 168 },
        { xFrac: 0.76, yFrac: 0.905, count: 5, scale: 0.85, hue: 192 },
        { xFrac: 0.855, yFrac: 0.88, count: 6, scale: 1.05, hue: 174 },
        { xFrac: 0.935, yFrac: 0.75, count: 4, scale: 1.0, hue: 182 }
      ];
      floraSpecs.forEach((spec) => {
        for (let i = 0; i < spec.count; i++) {
          this.flora.push({
            x: width * spec.xFrac + (rng() - 0.5) * 46,
            y: height * spec.yFrac + (rng() - 0.5) * 12,
            h: (26 + rng() * 38) * spec.scale,
            curve: (rng() - 0.5) * 28,
            phase: rng() * Math.PI * 2,
            hue: spec.hue + (rng() - 0.5) * 22
          });
        }
      });

      // Distant drifting abyssal jellyfish
      this.jellyfish = [];
      for (let i = 0; i < 4; i++) {
        this.jellyfish.push({
          x: width * (i < 2 ? 0.14 + rng() * 0.22 : 0.64 + rng() * 0.22),
          y: height * (0.18 + rng() * 0.45),
          size: 13 + rng() * 14,
          vx: (rng() - 0.5) * 12,
          vy: -(6 + rng() * 9),
          phase: rng() * Math.PI * 2,
          hue: i % 2 === 0 ? 176 : 196
        });
      }

      // Ancient intermeshing machinery gears anchored on left and right banks
      const minDim = Math.min(width, height);
      this.gears = [
        // Left turbine bank
        { x: width * 0.19, y: height * 0.56, r: minDim * 0.165, teeth: 18, speed: 0.09, alpha: 0.48, tone: 'dark' },
        { x: width * 0.19 + minDim * 0.21, y: height * 0.68, r: minDim * 0.095, teeth: 12, speed: -0.155, alpha: 0.52, tone: 'brass' },
        { x: width * 0.08, y: height * 0.36, r: minDim * 0.115, teeth: 14, speed: -0.075, alpha: 0.34, tone: 'dark' },
        // Right turbine bank
        { x: width * 0.81, y: height * 0.54, r: minDim * 0.155, teeth: 18, speed: -0.085, alpha: 0.46, tone: 'dark' },
        { x: width * 0.81 - minDim * 0.20, y: height * 0.67, r: minDim * 0.088, teeth: 11, speed: 0.165, alpha: 0.50, tone: 'brass' },
        { x: width * 0.92, y: height * 0.34, r: minDim * 0.125, teeth: 15, speed: 0.068, alpha: 0.32, tone: 'dark' },
        // Deep behind-planisphere ancient cogwheel silhouette (softened behind dual-node hub)
        { x: width * 0.5, y: height * 0.5, r: minDim * 0.42, teeth: 32, speed: 0.02, alpha: 0.11, tone: 'silhouette' }
      ];
    }

    _buildSeabedProfile(rng, segments, minY, maxY, dipCenter) {
      const pts = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        // Center is deeper trench floor, flanks rise up into cliffs
        const valley = Math.pow(Math.abs(t - 0.5) * 2, 1.8);
        const base = maxY - valley * (maxY - minY) + (t > 0.35 && t < 0.65 ? dipCenter * 0.15 : 0);
        const jitter = (rng() - 0.5) * 0.048;
        pts.push({ x: t, y: Math.min(0.99, Math.max(0.18, base + jitter)) });
      }
      return pts;
    }

    _buildCliffWall(rng, side, baseWidth, jagged) {
      const pts = [];
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps; // 0 = top, 1 = bottom
        // Overhang slightly at top & widen at bottom for claustrophobic trench frame
        const widthProfile = baseWidth * (0.72 + Math.pow(t, 1.55) * 0.92 + Math.sin(t * Math.PI * 1.4) * 0.25);
        const edge = widthProfile + (rng() - 0.5) * jagged;
        const x = side === 'left' ? Math.max(0.02, edge) : Math.min(0.98, 1 - edge);
        pts.push({ x, y: t });
      }
      return { side, pts };
    }

    getVentPositions() {
      return this.vents;
    }

    update(dt) {
      for (let i = 0; i < this.jellyfish.length; i++) {
        const j = this.jellyfish[i];
        j.phase += dt * 1.85;
        j.x += (j.vx + Math.sin(j.phase * 0.6) * 8) * dt;
        j.y += (j.vy + Math.sin(j.phase) * 9) * dt;

        if (j.y < -60) {
          j.y = this.height + 50;
        }
        if (j.x < -50) j.x = this.width + 40;
        if (j.x > this.width + 50) j.x = -40;
      }
    }

    drawBackdrop(ctx, time, lightMode) {
      const w = this.width;
      const h = this.height;

      // Gentle luminous ocean gradient (no crushing dark depth dropoff in Level 1)
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      if (lightMode === 'biolume') {
        bg.addColorStop(0, '#0c3e52');
        bg.addColorStop(0.35, '#082c3d');
        bg.addColorStop(0.75, '#062130');
        bg.addColorStop(1, '#051a27');
      } else if (lightMode === 'flood') {
        bg.addColorStop(0, '#124f68');
        bg.addColorStop(0.38, '#0c394d');
        bg.addColorStop(0.76, '#08293a');
        bg.addColorStop(1, '#06202e');
      } else {
        bg.addColorStop(0, '#0b3a4f');
        bg.addColorStop(0.35, '#082a3b');
        bg.addColorStop(0.74, '#061f2e');
        bg.addColorStop(1, '#051926');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle upper surface ambient pool radiating down into the trench
      const topGlow = ctx.createRadialGradient(w * 0.5, -h * 0.14, w * 0.04, w * 0.5, h * 0.08, Math.max(w, h) * 0.65);
      const topAlpha = lightMode === 'flood' ? 0.36 : lightMode === 'biolume' ? 0.24 : 0.20;
      topGlow.addColorStop(0, `rgba(48, 178, 206, ${topAlpha})`);
      topGlow.addColorStop(0.42, `rgba(18, 92, 128, ${topAlpha * 0.45})`);
      topGlow.addColorStop(1, 'rgba(2, 12, 22, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, w, h);

      // Faint animated caustic veil near the upper trench opening
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const cx = w * (0.22 + i * 0.19) + Math.sin(time * 0.35 + i * 1.7) * 45;
        const grad = ctx.createRadialGradient(cx, h * 0.04, 10, cx, h * 0.16, w * 0.22);
        grad.addColorStop(0, `rgba(56, 210, 225, ${lightMode === 'flood' ? 0.075 : 0.045})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, h * 0.08, w * 0.22, h * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawGodRays(ctx, time, lightMode) {
      const w = this.width;
      const h = this.height;
      const intensity = lightMode === 'flood' ? 1.45 : lightMode === 'biolume' ? 0.92 : 1.0;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const rays = [
        { x: 0.26, widthTop: 0.045, widthBot: 0.19, slant: 0.12, alpha: 0.055, speed: 0.22, phase: 0.2 },
        { x: 0.41, widthTop: 0.07, widthBot: 0.25, slant: 0.09, alpha: 0.075, speed: 0.17, phase: 1.5 },
        { x: 0.56, widthTop: 0.08, widthBot: 0.26, slant: -0.04, alpha: 0.08, speed: 0.19, phase: 2.8 },
        { x: 0.72, widthTop: 0.045, widthBot: 0.18, slant: -0.11, alpha: 0.052, speed: 0.24, phase: 4.1 }
      ];

      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        const sway = Math.sin(time * ray.speed + ray.phase) * w * 0.032;
        const xTop = w * ray.x + sway;
        const xBot = xTop + w * ray.slant;
        const wt = w * ray.widthTop;
        const wb = w * ray.widthBot;
        const breathe = 0.78 + 0.22 * Math.sin(time * (ray.speed * 1.6) + ray.phase);
        const a = ray.alpha * breathe * intensity;

        const grad = ctx.createLinearGradient(xTop, 0, xBot, h * 0.92);
        grad.addColorStop(0, `rgba(110, 232, 240, ${a})`);
        grad.addColorStop(0.45, `rgba(42, 168, 198, ${a * 0.48})`);
        grad.addColorStop(1, 'rgba(8, 52, 72, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(xTop - wt, 0);
        ctx.lineTo(xTop + wt, 0);
        ctx.lineTo(xBot + wb, h * 0.94);
        ctx.lineTo(xBot - wb, h * 0.94);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    drawFarArchitectureAndRidges(ctx, time, px, py) {
      const w = this.width;
      const h = this.height;

      ctx.save();
      ctx.translate(px * 0.22, py * 0.2);

      // Massive sunken observatory arch spanning the background chasm
      ctx.strokeStyle = 'rgba(12, 42, 58, 0.72)';
      ctx.lineWidth = Math.max(18, Math.min(w, h) * 0.042);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.98, Math.min(w, h) * 0.64, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(52, 134, 152, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.98, Math.min(w, h) * 0.64 - Math.min(w, h) * 0.02, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      // Secondary outer ruined aqueduct ribs
      ctx.strokeStyle = 'rgba(8, 28, 42, 0.65)';
      ctx.lineWidth = 10;
      const pillarXs = [0.29, 0.71];
      pillarXs.forEach((pf) => {
        ctx.beginPath();
        ctx.moveTo(w * pf, h * 0.12);
        ctx.lineTo(w * pf, h * 0.96);
        ctx.stroke();

        // Faint amber beacon eye high up on far ruin pillar
        const beaconAlpha = 0.35 + 0.25 * Math.sin(time * 1.4 + pf * 10);
        const bg = ctx.createRadialGradient(w * pf, h * 0.31, 0, w * pf, h * 0.31, 18);
        bg.addColorStop(0, `rgba(255, 174, 66, ${beaconAlpha})`);
        bg.addColorStop(1, 'rgba(255, 174, 66, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(w * pf, h * 0.31, 18, 0, Math.PI * 2);
        ctx.fill();
      });

      // Far seabed ridge silhouette
      this._fillProfile(ctx, this.farRidge, '#030f1a', 'rgba(34, 112, 132, 0.16)');

      ctx.restore();

      // Distant drifting jellyfish
      this._drawJellyfish(ctx, px * 0.32, py * 0.32);
    }

    _drawJellyfish(ctx, px, py) {
      ctx.save();
      ctx.translate(px, py);
      for (let i = 0; i < this.jellyfish.length; i++) {
        const j = this.jellyfish[i];
        const pulse = Math.sin(j.phase);
        const bellW = j.size * (0.94 + pulse * 0.12);
        const bellH = j.size * (0.72 - pulse * 0.08);

        ctx.save();
        ctx.translate(j.x, j.y);

        // Soft aura
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, bellW * 2.2);
        glow.addColorStop(0, `hsla(${j.hue}, 92%, 70%, 0.14)`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, bellW * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Trailing translucent tentacles
        ctx.strokeStyle = `hsla(${j.hue}, 88%, 76%, 0.22)`;
        ctx.lineWidth = 1;
        for (let t = -2; t <= 2; t++) {
          const tx = t * (bellW * 0.22);
          ctx.beginPath();
          ctx.moveTo(tx, bellH * 0.22);
          ctx.bezierCurveTo(
            tx + Math.sin(j.phase + t) * 7,
            bellH * 1.15,
            tx - Math.cos(j.phase + t) * 9,
            bellH * 2.0,
            tx + Math.sin(j.phase * 1.3 + t) * 11,
            bellH * 2.85
          );
          ctx.stroke();
        }

        // Translucent bell dome
        const bellGrad = ctx.createRadialGradient(0, -bellH * 0.25, 1, 0, 0, bellW);
        bellGrad.addColorStop(0, `hsla(${j.hue}, 95%, 86%, 0.36)`);
        bellGrad.addColorStop(0.7, `hsla(${j.hue}, 85%, 56%, 0.16)`);
        bellGrad.addColorStop(1, `hsla(${j.hue}, 90%, 72%, 0.42)`);
        ctx.fillStyle = bellGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, bellW * 0.65, bellH, 0, Math.PI, 0, false);
        ctx.quadraticCurveTo(0, bellH * 0.38, -bellW * 0.65, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
      ctx.restore();
    }

    drawMachinery(ctx, time, px, py, planisphereState) {
      const w = this.width;
      const h = this.height;
      const cx = w * 0.5 + px * 0.65;
      const cy = h * 0.5 + py * 0.65;
      const minDim = Math.min(w, h);
      const ballastRatio = planisphereState ? planisphereState.ballastLevel : 0.52;

      ctx.save();
      ctx.translate(px * 0.42, py * 0.42);

      // 1. Midground trench cliff walls
      this._fillCliffWall(ctx, this.midLeftWall, '#04121d', 'rgba(42, 118, 134, 0.2)');
      this._fillCliffWall(ctx, this.midRightWall, '#04121d', 'rgba(42, 118, 134, 0.2)');

      // 2. Heavy ballast conduits/pipes connecting trench flanks to Node α (left) & Node β (right)
      const nodesPos = planisphereState && planisphereState.getNodePositions ? planisphereState.getNodePositions() : null;
      const aX = nodesPos ? nodesPos.alpha.x - nodesPos.alpha.r * 0.94 : cx - minDim * 0.34;
      const aY = nodesPos ? nodesPos.alpha.y : cy;
      const bX = nodesPos ? nodesPos.beta.x + nodesPos.beta.r * 0.94 : cx + minDim * 0.34;
      const bY = nodesPos ? nodesPos.beta.y : cy;
      const nR = nodesPos ? nodesPos.alpha.r : minDim * 0.18;

      this._drawConduitPipe(ctx, w * 0.02, h * 0.40, aX, aY - nR * 0.25, time, ballastRatio, '255, 190, 92');
      this._drawConduitPipe(ctx, w * 0.02, h * 0.72, aX, aY + nR * 0.34, time + 1.3, ballastRatio, '255, 190, 92');
      this._drawConduitPipe(ctx, w * 0.98, h * 0.40, bX, bY - nR * 0.25, time + 0.7, ballastRatio, '56, 240, 226');
      this._drawConduitPipe(ctx, w * 0.98, h * 0.72, bX, bY + nR * 0.34, time + 2.1, ballastRatio, '56, 240, 226');

      // 3. Hydraulic piston columns on left & right machinery bays
      this._drawPistonColumn(ctx, w * 0.245, h * 0.89, minDim * 0.26, time, 0);
      this._drawPistonColumn(ctx, w * 0.755, h * 0.89, minDim * 0.26, time, Math.PI * 0.6);

      // 4. Slowly rotating submerged brass & iron gears
      for (let i = 0; i < this.gears.length; i++) {
        const g = this.gears[i];
        this._drawGear(ctx, g.x, g.y, g.r, g.teeth, time * g.speed, g.alpha, g.tone);
      }

      // 5. Swaying mooring chains from upper abyss
      for (let i = 0; i < this.chains.length; i++) {
        this._drawChain(ctx, this.chains[i], time);
      }

      // 6. Bulkhead warm tungsten lamps on the side machinery structures
      this._drawBulkheadLamp(ctx, w * 0.245, h * 0.635, time, 0.2);
      this._drawBulkheadLamp(ctx, w * 0.755, h * 0.635, time, 1.9);
      this._drawBulkheadLamp(ctx, w * 0.115, h * 0.48, time, 3.3);
      this._drawBulkheadLamp(ctx, w * 0.885, h * 0.48, time, 4.7);

      ctx.restore();
    }

    drawForegroundTrench(ctx, time, px, py) {
      ctx.save();
      ctx.translate(px * 0.9, py * 0.82);

      // Foreground dark seabed + rim light
      this._fillProfile(ctx, this.seabed, '#020911', 'rgba(46, 152, 168, 0.22)');

      // Foreground cliff framing edges
      this._fillCliffWall(ctx, this.foreLeftWall, '#01070e', 'rgba(30, 96, 114, 0.18)');
      this._fillCliffWall(ctx, this.foreRightWall, '#01070e', 'rgba(30, 96, 114, 0.18)');

      // Thermal vents glowing softly in the seabed fissures
      for (let i = 0; i < this.vents.length; i++) {
        const v = this.vents[i];
        const flicker = 0.76 + 0.24 * Math.sin(time * 3.1 + i * 2.2) + 0.1 * Math.cos(time * 7.4 + i);
        const r = 46 * v.strength;

        // Warm volcanic ambient bounce
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(v.x, v.y, 2, v.x, v.y - 6, r * 1.45);
        g.addColorStop(0, `rgba(255, 134, 48, ${0.42 * flicker})`);
        g.addColorStop(0.45, `rgba(210, 74, 24, ${0.18 * flicker})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(v.x, v.y, r * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Basalt chimney cone
        ctx.fillStyle = '#071018';
        ctx.beginPath();
        ctx.moveTo(v.x - 18, v.y + 18);
        ctx.lineTo(v.x - 9, v.y - 2);
        ctx.lineTo(v.x + 9, v.y - 2);
        ctx.lineTo(v.x + 20, v.y + 18);
        ctx.closePath();
        ctx.fill();

        // Glowing vent lip
        ctx.strokeStyle = `rgba(255, 166, 76, ${0.65 * flicker})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(v.x - 8, v.y - 2);
        ctx.lineTo(v.x + 8, v.y - 2);
        ctx.stroke();
      }

      // Bioluminescent swaying flora / deep sea tube corals
      ctx.save();
      for (let i = 0; i < this.flora.length; i++) {
        const f = this.flora[i];
        const sway = Math.sin(time * 1.2 + f.phase) * 8;
        const tipX = f.x + f.curve + sway;
        const tipY = f.y - f.h;

        ctx.strokeStyle = `hsla(${f.hue}, 58%, 34%, 0.72)`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.quadraticCurveTo(f.x + f.curve * 0.45 + sway * 0.35, f.y - f.h * 0.55, tipX, tipY);
        ctx.stroke();

        // Glowing tip bulb
        const bulb = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 11);
        const pulse = 0.68 + 0.32 * Math.sin(time * 1.8 + f.phase);
        bulb.addColorStop(0, `hsla(${f.hue}, 96%, 78%, ${0.85 * pulse})`);
        bulb.addColorStop(0.45, `hsla(${f.hue}, 90%, 56%, ${0.32 * pulse})`);
        bulb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bulb;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
    }

    _fillProfile(ctx, pts, fill, rimColor) {
      const w = this.width;
      const h = this.height;
      ctx.beginPath();
      ctx.moveTo(0, h + 10);
      for (let i = 0; i < pts.length; i++) {
        ctx.lineTo(pts[i].x * w, pts[i].y * h);
      }
      ctx.lineTo(w, h + 10);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      // Subtle rim highlight catching overhead light
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const px = pts[i].x * w;
        const py = pts[i].y * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    _fillCliffWall(ctx, wall, fill, rimColor) {
      const w = this.width;
      const h = this.height;
      const startX = wall.side === 'left' ? -40 : w + 40;
      ctx.beginPath();
      ctx.moveTo(startX, -20);
      for (let i = 0; i < wall.pts.length; i++) {
        ctx.lineTo(wall.pts[i].x * w, wall.pts[i].y * h);
      }
      ctx.lineTo(startX, h + 20);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      // Rim highlight along the cliff edge
      ctx.beginPath();
      for (let i = 0; i < wall.pts.length; i++) {
        const x = wall.pts[i].x * w;
        const y = wall.pts[i].y * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    _drawGear(ctx, x, y, r, teeth, angle, alpha, tone) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;

      const outerR = r;
      const rootR = r * 0.89;
      const innerR = r * 0.72;
      const hubR = r * 0.24;

      const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, hubR * 0.2, 0, 0, outerR);
      if (tone === 'brass') {
        grad.addColorStop(0, '#c89b5a');
        grad.addColorStop(0.55, '#6b4d27');
        grad.addColorStop(1, '#263233');
      } else if (tone === 'silhouette') {
        grad.addColorStop(0, '#133240');
        grad.addColorStop(1, '#081a24');
      } else {
        grad.addColorStop(0, '#36585c');
        grad.addColorStop(0.5, '#1b3138');
        grad.addColorStop(1, '#0c1c24');
      }

      // Outer toothed ring path
      ctx.beginPath();
      const step = (Math.PI * 2) / teeth;
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.22;
        const a2 = a0 + step * 0.42;
        const a3 = a0 + step * 0.64;
        const a4 = a0 + step * 0.86;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        else ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
        ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
        ctx.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR);
        ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
      }
      ctx.closePath();

      // Inner cutout circle (even-odd)
      ctx.moveTo(innerR, 0);
      ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
      ctx.fillStyle = grad;
      ctx.fill('evenodd');

      ctx.strokeStyle = tone === 'brass' ? 'rgba(242, 206, 138, 0.45)' : 'rgba(84, 178, 186, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Spokes
      const spokes = Math.max(4, Math.min(8, Math.round(teeth / 3)));
      ctx.fillStyle = grad;
      for (let s = 0; s < spokes; s++) {
        ctx.save();
        ctx.rotate((s * Math.PI * 2) / spokes);
        ctx.fillRect(-r * 0.048, hubR * 0.7, r * 0.096, innerR - hubR * 0.65);
        ctx.restore();
      }

      // Center hub + rivets
      ctx.beginPath();
      ctx.arc(0, 0, hubR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, hubR * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = '#06131c';
      ctx.fill();

      ctx.fillStyle = tone === 'brass' ? 'rgba(255, 224, 162, 0.55)' : 'rgba(92, 188, 198, 0.35)';
      const rivetR = (innerR + rootR) * 0.5;
      for (let i = 0; i < spokes * 2; i++) {
        const ra = (i * Math.PI * 2) / (spokes * 2);
        ctx.beginPath();
        ctx.arc(Math.cos(ra) * rivetR, Math.sin(ra) * rivetR, Math.max(1.5, r * 0.018), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawConduitPipe(ctx, x1, y1, x2, y2, time, ballastRatio, pulseRgb = '56, 240, 226') {
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5 + (y2 > y1 ? -32 : 24);

      ctx.save();
      // Pipe outer casing
      ctx.strokeStyle = '#0b1e29';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();

      // Metallic highlight rim
      ctx.strokeStyle = 'rgba(130, 112, 74, 0.48)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();

      // Inner dark channel
      ctx.strokeStyle = '#071a24';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();

      // Animated pressurized glowing pulse flowing into the chamber
      ctx.strokeStyle = `rgba(${pulseRgb}, ${0.32 + ballastRatio * 0.45})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 34]);
      ctx.lineDashOffset = -time * (36 + ballastRatio * 48);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Brass pipe collar clamps
      [0.25, 0.52, 0.78].forEach((t) => {
        const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
        const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
        ctx.fillStyle = '#5e4526';
        ctx.strokeStyle = 'rgba(232, 194, 128, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.restore();
    }

    _drawPistonColumn(ctx, x, baseY, height, time, phase) {
      const stroke = Math.sin(time * 0.65 + phase) * 14;
      const housingH = height * 0.62;
      const rodTop = baseY - height + stroke;

      ctx.save();
      // Chrome/brass inner piston rod
      const rodGrad = ctx.createLinearGradient(x - 8, 0, x + 8, 0);
      rodGrad.addColorStop(0, '#1a2f36');
      rodGrad.addColorStop(0.5, '#6d9196');
      rodGrad.addColorStop(1, '#122229');
      ctx.fillStyle = rodGrad;
      ctx.fillRect(x - 7, rodTop, 14, height - stroke);

      // Outer heavy riveted housing
      const houseGrad = ctx.createLinearGradient(x - 20, 0, x + 20, 0);
      houseGrad.addColorStop(0, '#091822');
      houseGrad.addColorStop(0.35, '#2b474b');
      houseGrad.addColorStop(0.65, '#473d28');
      houseGrad.addColorStop(1, '#08131b');
      ctx.fillStyle = houseGrad;
      ctx.fillRect(x - 19, baseY - housingH, 38, housingH);
      ctx.strokeStyle = 'rgba(202, 158, 92, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x - 19, baseY - housingH, 38, housingH);

      // Cap flange
      ctx.fillStyle = '#5c4324';
      ctx.fillRect(x - 25, baseY - housingH - 6, 50, 10);
      ctx.fillRect(x - 14, rodTop - 5, 28, 8);

      // Glowing pressure slit gauge on housing
      const gaugeAlpha = 0.45 + 0.35 * Math.sin(time * 1.4 + phase);
      ctx.fillStyle = `rgba(56, 240, 226, ${gaugeAlpha})`;
      ctx.fillRect(x - 2, baseY - housingH * 0.78, 4, housingH * 0.45);
      ctx.restore();
    }

    _drawChain(ctx, chain, time) {
      const w = this.width;
      const h = this.height;
      const anchorX = chain.xFrac * w;
      const totalLen = chain.lengthFrac * h;
      const segLen = totalLen / chain.links;
      const sway = Math.sin(time * 0.55 + chain.phase) * w * chain.swayAmp;

      ctx.save();
      ctx.strokeStyle = 'rgba(56, 84, 92, 0.55)';
      ctx.lineWidth = 2.4;

      for (let i = 0; i < chain.links; i++) {
        const t0 = i / chain.links;
        const t1 = (i + 1) / chain.links;
        const x0 = anchorX + Math.pow(t0, 1.4) * sway;
        const y0 = t0 * totalLen;
        const x1 = anchorX + Math.pow(t1, 1.4) * sway;
        const y1 = t1 * totalLen;
        const mx = (x0 + x1) * 0.5;
        const my = (y0 + y1) * 0.5;
        const ang = Math.atan2(y1 - y0, x1 - x0);

        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, segLen * 0.48, i % 2 === 0 ? 4.8 : 2.1, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawBulkheadLamp(ctx, x, y, time, phase) {
      const flicker = 0.86 + 0.14 * Math.sin(time * 2.2 + phase);

      // Soft radial tungsten pool
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 92);
      glow.addColorStop(0, `rgba(255, 200, 112, ${0.42 * flicker})`);
      glow.addColorStop(0.35, `rgba(255, 148, 56, ${0.15 * flicker})`);
      glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Lamp casing
      ctx.fillStyle = '#382a1a';
      ctx.beginPath();
      ctx.arc(x, y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 194, 122, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Bright filament bulb
      ctx.fillStyle = `rgba(255, 232, 178, ${flicker})`;
      ctx.beginPath();
      ctx.arc(x, y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ns.AbyssalEnvironment = AbyssalEnvironment;
})(window.Nautilus = window.Nautilus || {});
