/* ==========================================================================
   NAUTILUS PLANISPHERE — Central Chamber-Ballast Planisphere
   The hero interactive centerpiece: riveted pressure frame, 4 sight-glass
   ballast chambers with animated fluid levels, 3 rotating engraved rings,
   mechanical aperture iris, wireframe globe, and magnetic needle.
   ========================================================================== */
(function (ns) {
  'use strict';

  const ROMANS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  function normAngle(a) {
    let r = a % (Math.PI * 2);
    if (r < 0) r += Math.PI * 2;
    return r;
  }

  function shortestAngleDist(a, b) {
    let d = normAngle(a - b);
    if (d > Math.PI) d -= Math.PI * 2;
    return Math.abs(d);
  }

  class ChamberBallastPlanisphere {
    constructor() {
      // Three interactive concentric rings
      this.rings = [
        {
          name: 'Outer',
          angle: 0.35,
          targetAngle: 0.35,
          autoSpeed: 0.045,
          innerFrac: 0.74,
          outerFrac: 0.89,
          hover: 0
        },
        {
          name: 'Middle',
          angle: 1.95,
          targetAngle: 1.95,
          autoSpeed: -0.072,
          innerFrac: 0.56,
          outerFrac: 0.70,
          hover: 0
        },
        {
          name: 'Inner',
          angle: 4.15,
          targetAngle: 4.15,
          autoSpeed: 0.11,
          innerFrac: 0.38,
          outerFrac: 0.51,
          hover: 0
        }
      ];

      this.ballastLevel = 0.52;
      this.targetBallast = 0.52;
      this.ventTimer = 0;
      this.irisOpen = 0.32; // opens wider when entering active gameplay
      this.alignmentPulse = 0;
      this.aligned = false;
      this.wasAligned = false;

      this.needleAngle = -Math.PI / 2;
      this.hoveredRing = -1;
      this.draggingRing = -1;
      this.dragOffset = 0;

      this.cx = 0;
      this.cy = 0;
      this.radius = 200;

      // Internal ballast tank bubble specks
      this.tankBubbles = [];
      for (let t = 0; t < 4; t++) {
        const list = [];
        for (let i = 0; i < 8; i++) {
          list.push({
            u: (Math.random() - 0.5) * 0.65,
            v: Math.random(),
            r: 1.2 + Math.random() * 2.2,
            speed: 0.2 + Math.random() * 0.35
          });
        }
        this.tankBubbles.push(list);
      }
    }

    setLayout(cx, cy, radius) {
      this.cx = cx;
      this.cy = cy;
      this.radius = radius;
    }

    setBallast(val) {
      this.targetBallast = Math.min(0.95, Math.max(0.1, val));
    }

    triggerVent(particles) {
      this.ventTimer = 1.65;
      const nozzlePos = this.getBallastNozzlePositions();
      if (particles) {
        nozzlePos.forEach((p) => {
          particles.spawnBubbleBurst(p.x, p.y, 16, 14, 1.35);
        });
      }
    }

    nudgeRing(index, dir) {
      const ring = this.rings[index];
      if (!ring) return;
      ring.targetAngle += dir * (Math.PI / 12); // 15 deg crisp mechanical detent
    }

    alignAllRings() {
      this.rings.forEach((r) => {
        // Snap target to nearest 2π multiple so it animates smoothly to zenith
        const turns = Math.round(r.angle / (Math.PI * 2));
        r.targetAngle = turns * Math.PI * 2;
      });
    }

    getBallastNozzlePositions() {
      const R = this.radius * 1.12;
      const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
      return angles.map((a) => ({
        x: this.cx + Math.cos(a) * R,
        y: this.cy + Math.sin(a) * R
      }));
    }

    getAlignmentDeg() {
      const diffs = this.rings.map((r) => shortestAngleDist(r.angle, 0));
      const avg = (diffs[0] + diffs[1] + diffs[2]) / 3;
      return Math.round((avg * 180) / Math.PI) % 360;
    }

    hitTestRing(x, y) {
      const dist = Math.hypot(x - this.cx, y - this.cy);
      for (let i = 0; i < this.rings.length; i++) {
        const ring = this.rings[i];
        if (dist >= ring.innerFrac * this.radius && dist <= ring.outerFrac * this.radius) {
          return i;
        }
      }
      return -1;
    }

    hitTestBallast(x, y) {
      const positions = this.getBallastNozzlePositions();
      const hitR = this.radius * 0.16;
      for (let i = 0; i < positions.length; i++) {
        if (Math.hypot(x - positions[i].x, y - positions[i].y) <= hitR) {
          return i;
        }
      }
      return -1;
    }

    pointerDown(x, y) {
      const ringIdx = this.hitTestRing(x, y);
      if (ringIdx !== -1) {
        this.draggingRing = ringIdx;
        const a = Math.atan2(y - this.cy, x - this.cx);
        this.dragOffset = a - this.rings[ringIdx].targetAngle;
        return { type: 'ring', index: ringIdx };
      }
      const tankIdx = this.hitTestBallast(x, y);
      if (tankIdx !== -1) {
        return { type: 'ballast', index: tankIdx };
      }
      return { type: 'none' };
    }

    pointerMove(x, y) {
      if (this.draggingRing !== -1) {
        const a = Math.atan2(y - this.cy, x - this.cx);
        const ring = this.rings[this.draggingRing];
        ring.targetAngle = a - this.dragOffset;
        this.hoveredRing = this.draggingRing;
        return this.draggingRing;
      }
      this.hoveredRing = this.hitTestRing(x, y);
      return this.hoveredRing;
    }

    pointerUp() {
      this.draggingRing = -1;
    }

    update(dt, time, isPlaying, pointer, particles) {
      // Smooth ballast tank level
      this.ballastLevel += (this.targetBallast - this.ballastLevel) * Math.min(1, dt * 3.5);

      // Venting cascade
      if (this.ventTimer > 0) {
        this.ventTimer = Math.max(0, this.ventTimer - dt);
        if (particles && Math.random() < 0.65) {
          const nozzles = this.getBallastNozzlePositions();
          const n = nozzles[Math.floor(Math.random() * nozzles.length)];
          particles.spawnBubbleBurst(n.x, n.y, 2, 10, 1.15);
        }
      }

      // Aperture iris smoothly widens once player starts the game
      const targetIris = isPlaying ? 0.88 : 0.36;
      this.irisOpen += (targetIris - this.irisOpen) * Math.min(1, dt * 2.2);

      // Update rings
      for (let i = 0; i < this.rings.length; i++) {
        const r = this.rings[i];
        if (!isPlaying) {
          // Gentle mesmerizing rotation behind the title screen
          r.targetAngle += r.autoSpeed * dt;
        }
        r.angle += (r.targetAngle - r.angle) * Math.min(1, dt * 9.5);
        const targetHover = this.hoveredRing === i ? 1 : 0;
        r.hover += (targetHover - r.hover) * Math.min(1, dt * 10);
      }

      // Alignment check (only active in play mode)
      const deg = this.getAlignmentDeg();
      this.aligned = isPlaying && deg <= 7;
      if (this.aligned) {
        this.alignmentPulse = Math.min(1, this.alignmentPulse + dt * 2.6);
      } else {
        this.alignmentPulse = Math.max(0, this.alignmentPulse - dt * 1.8);
      }

      const justAligned = this.aligned && !this.wasAligned;
      this.wasAligned = this.aligned;

      // Update internal tank bubbles
      const ventBoost = this.ventTimer > 0 ? 3.2 : 1.0;
      for (let t = 0; t < 4; t++) {
        const list = this.tankBubbles[t];
        for (let i = 0; i < list.length; i++) {
          list[i].v += list[i].speed * ventBoost * dt;
          if (list[i].v > 1) list[i].v -= 1;
        }
      }

      // Smooth magnetic compass needle pointing subtly toward cursor (or zenith on title)
      let desiredNeedle = -Math.PI / 2 + Math.sin(time * 0.4) * 0.14;
      if (isPlaying && pointer && pointer.active) {
        desiredNeedle = Math.atan2(pointer.y - this.cy, pointer.x - this.cx);
      }
      let diff = desiredNeedle - this.needleAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.needleAngle += diff * Math.min(1, dt * 5.2);

      return { justAligned };
    }

    draw(ctx, time, lightMode) {
      const cx = this.cx;
      const cy = this.cy;
      const R = this.radius;

      ctx.save();
      ctx.translate(cx, cy);

      // 1. Ambient abyssal aura halo radiating behind the planisphere chamber
      const haloR = R * 1.62;
      const halo = ctx.createRadialGradient(0, 0, R * 0.25, 0, 0, haloR);
      const cyanStrength = (lightMode === 'biolume' ? 0.30 : lightMode === 'flood' ? 0.24 : 0.20) + this.alignmentPulse * 0.18;
      halo.addColorStop(0, `rgba(56, 240, 226, ${cyanStrength})`);
      halo.addColorStop(0.46, `rgba(18, 128, 152, ${cyanStrength * 0.42})`);
      halo.addColorStop(0.75, 'rgba(6, 46, 66, 0.08)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Heavy anchor struts / chamber mounting cross-beams behind the main frame
      this._drawSupportStruts(ctx, R);

      // 3. Recessed interior dark pressure chamber plate
      const wellGrad = ctx.createRadialGradient(0, -R * 0.1, R * 0.1, 0, 0, R * 0.96);
      wellGrad.addColorStop(0, '#072230');
      wellGrad.addColorStop(0.55, '#04141f');
      wellGrad.addColorStop(1, '#020b12');
      ctx.fillStyle = wellGrad;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.95, 0, Math.PI * 2);
      ctx.fill();

      // Subtle concentric engraved reticle grid etched onto the chamber backing
      this._drawBackingReticle(ctx, R, time);

      // 4. Outer fixed brass pressure housing ring
      this._drawOuterHousing(ctx, R, time);

      // 5. Three interactive counter-rotating planisphere rings
      this._drawOuterRing(ctx, R, this.rings[0], time);
      this._drawMiddleRing(ctx, R, this.rings[1], time);
      this._drawInnerRing(ctx, R, this.rings[2], time);

      // 6. Central bathysphere core, wireframe globe, aperture iris & magnetic needle
      this._drawCentralCore(ctx, R, time);

      // 7. Four mounted sight-glass ballast chambers at NE / SE / SW / NW
      this._drawBallastChambers(ctx, R, time);

      // 8. Zenith meridian calibration marker at 12 o'clock
      this._drawZenithMarker(ctx, R, time);

      // 9. Alignment harmonic resonance ring burst
      if (this.alignmentPulse > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255, 224, 146, ${this.alignmentPulse * 0.55})`;
        ctx.lineWidth = 3 + this.alignmentPulse * 4;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.935, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(56, 240, 226, ${this.alignmentPulse * 0.7})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    _drawSupportStruts(ctx, R) {
      ctx.save();
      const angles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      angles.forEach((a) => {
        ctx.save();
        ctx.rotate(a);
        const grad = ctx.createLinearGradient(0, -14, 0, 14);
        grad.addColorStop(0, '#13242c');
        grad.addColorStop(0.5, '#4b3b24');
        grad.addColorStop(1, '#0d1a21');
        ctx.fillStyle = grad;
        ctx.fillRect(R * 0.9, -12, R * 0.34, 24);
        ctx.strokeStyle = 'rgba(218, 178, 108, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(R * 0.9, -12, R * 0.34, 24);
        ctx.restore();
      });
      ctx.restore();
    }

    _drawBackingReticle(ctx, R, time) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 200, 212, 0.12)';
      ctx.lineWidth = 1;

      [0.24, 0.36, 0.54, 0.72, 0.9].forEach((f) => {
        ctx.beginPath();
        ctx.arc(0, 0, R * f, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Radial meridian rays
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.28, Math.sin(a) * R * 0.28);
        ctx.lineTo(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93);
        ctx.stroke();
      }

      // Soft rotating radar sweep behind the brass rings
      ctx.save();
      ctx.rotate(time * 0.35);
      const sweep = ctx.createLinearGradient(0, 0, R * 0.92, 0);
      sweep.addColorStop(0, 'rgba(56, 240, 226, 0.12)');
      sweep.addColorStop(1, 'rgba(56, 240, 226, 0)');
      ctx.fillStyle = sweep;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R * 0.92, -0.32, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    _drawOuterHousing(ctx, R, time) {
      const inner = R * 0.915;
      const outer = R * 1.03;

      const brass = ctx.createLinearGradient(-outer, -outer, outer, outer);
      brass.addColorStop(0, '#a88148');
      brass.addColorStop(0.28, '#5f4626');
      brass.addColorStop(0.55, '#2b4d49'); // verdigris oxidized patina
      brass.addColorStop(0.82, '#7d5c30');
      brass.addColorStop(1, '#3b2c1a');

      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.arc(0, 0, inner, 0, Math.PI * 2, true);
      ctx.fillStyle = brass;
      ctx.fill('evenodd');

      // Highlight rims
      ctx.strokeStyle = 'rgba(244, 212, 152, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, outer - 1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 240, 226, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, inner + 1, 0, Math.PI * 2);
      ctx.stroke();

      // 24 outer housing bolts/rivets
      const boltR = (inner + outer) * 0.5;
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI * 2) / 24;
        const bx = Math.cos(a) * boltR;
        const by = Math.sin(a) * boltR;
        ctx.fillStyle = i % 6 === 0 ? '#f4d394' : '#3a2b19';
        ctx.beginPath();
        ctx.arc(bx, by, i % 6 === 0 ? 4.2 : 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 226, 170, 0.45)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // 4 cardinal clamp brackets with tiny amber pilot lamps
      const cardinals = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
      cardinals.forEach((a, idx) => {
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = '#4f3a20';
        ctx.strokeStyle = 'rgba(235, 198, 128, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.fillRect(R * 0.96, -13, R * 0.105, 26);
        ctx.strokeRect(R * 0.96, -13, R * 0.105, 26);

        const glow = 0.65 + 0.35 * Math.sin(time * 2.1 + idx * 1.6);
        ctx.fillStyle = this.aligned
          ? `rgba(110, 255, 240, ${glow})`
          : `rgba(255, 178, 72, ${glow})`;
        ctx.beginPath();
        ctx.arc(R * 1.015, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();
    }

    _drawOuterRing(ctx, R, ring, time) {
      const inner = R * ring.innerFrac;
      const outer = R * ring.outerFrac;
      const mid = (inner + outer) * 0.5;

      ctx.save();
      ctx.rotate(ring.angle);

      // Ring brass body
      const grad = ctx.createLinearGradient(-outer, -outer, outer, outer);
      grad.addColorStop(0, '#c69a55');
      grad.addColorStop(0.32, '#7d5a2d');
      grad.addColorStop(0.68, '#3d5852');
      grad.addColorStop(1, '#9d7438');

      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.arc(0, 0, inner, 0, Math.PI * 2, true);
      ctx.fillStyle = grad;
      ctx.fill('evenodd');

      // Subtle glowing groove edge when hovered or aligned
      const edgeGlow = 0.28 + ring.hover * 0.58 + this.alignmentPulse * 0.4;
      ctx.strokeStyle = `rgba(56, 240, 226, ${edgeGlow})`;
      ctx.lineWidth = 1.4 + ring.hover * 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 212, 150, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, inner, 0, Math.PI * 2);
      ctx.stroke();

      // 72 engraved degree ticks
      for (let i = 0; i < 72; i++) {
        const a = (i * Math.PI * 2) / 72 - Math.PI / 2;
        const major = i % 6 === 0;
        const cardinal = i % 18 === 0;
        const r0 = outer - (cardinal ? 11 : major ? 8 : 4.5);
        const r1 = outer - 1.2;
        ctx.strokeStyle = cardinal ? '#ffe4a8' : major ? 'rgba(242, 206, 138, 0.78)' : 'rgba(218, 190, 140, 0.36)';
        ctx.lineWidth = cardinal ? 2 : major ? 1.2 : 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }

      // Roman numerals around the ring
      ctx.fillStyle = 'rgba(255, 232, 184, 0.88)';
      ctx.font = `600 ${Math.max(8, Math.round(R * 0.052))}px Cinzel, Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12 - Math.PI / 2;
        ctx.save();
        ctx.rotate(a + Math.PI / 2);
        ctx.translate(0, -mid + 2);
        ctx.fillText(ROMANS[i], 0, 0);
        ctx.restore();
      }

      // Alignment diamond gem at top meridian (0 deg)
      this._drawRingKeystone(ctx, 0, -mid - (outer - inner) * 0.36, 5.5, this.aligned, time);

      ctx.restore();
    }

    _drawMiddleRing(ctx, R, ring, time) {
      const inner = R * ring.innerFrac;
      const outer = R * ring.outerFrac;
      const mid = (inner + outer) * 0.5;

      ctx.save();
      ctx.rotate(ring.angle);

      const grad = ctx.createRadialGradient(0, 0, inner, 0, 0, outer);
      grad.addColorStop(0, '#12313b');
      grad.addColorStop(0.45, '#1e4a52');
      grad.addColorStop(1, '#584429');

      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.arc(0, 0, inner, 0, Math.PI * 2, true);
      ctx.fillStyle = grad;
      ctx.fill('evenodd');

      // Glowing inlaid meridian track
      ctx.strokeStyle = `rgba(56, 240, 226, ${0.34 + ring.hover * 0.55 + this.alignmentPulse * 0.35})`;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([14, 9, 4, 9]);
      ctx.beginPath();
      ctx.arc(0, 0, mid, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Brass rims
      ctx.strokeStyle = 'rgba(232, 194, 126, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, inner, 0, Math.PI * 2);
      ctx.stroke();

      // Engraved star-nodes / astrolabe pips
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8 - Math.PI / 2;
        const px = Math.cos(a) * mid;
        const py = Math.sin(a) * mid;
        ctx.fillStyle = i === 0 ? '#74fff4' : '#e6be78';
        ctx.beginPath();
        ctx.arc(px, py, i === 0 ? 4.4 : 3.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Eccentric ancient astrolabe arc
      ctx.strokeStyle = 'rgba(244, 212, 150, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, R * 0.08, mid * 0.88, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();

      // Alignment keystone
      this._drawRingKeystone(ctx, 0, -outer + 2, 5, this.aligned, time + 0.8);

      ctx.restore();
    }

    _drawInnerRing(ctx, R, ring, time) {
      const inner = R * ring.innerFrac;
      const outer = R * ring.outerFrac;
      const mid = (inner + outer) * 0.5;

      ctx.save();
      ctx.rotate(ring.angle);

      const grad = ctx.createLinearGradient(0, -outer, 0, outer);
      grad.addColorStop(0, '#dfb66d');
      grad.addColorStop(0.5, '#7e5c2c');
      grad.addColorStop(1, '#3c5e5b');

      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.arc(0, 0, inner, 0, Math.PI * 2, true);
      ctx.fillStyle = grad;
      ctx.fill('evenodd');

      ctx.strokeStyle = `rgba(56, 240, 226, ${0.4 + ring.hover * 0.55 + this.alignmentPulse * 0.4})`;
      ctx.lineWidth = 1.5 + ring.hover;
      ctx.beginPath();
      ctx.arc(0, 0, outer, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, inner, 0, Math.PI * 2);
      ctx.stroke();

      // Filigree spokes projecting subtly inward
      ctx.strokeStyle = 'rgba(242, 206, 138, 0.65)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (inner - R * 0.06), Math.sin(a) * (inner - R * 0.06));
        ctx.stroke();
      }

      // 16 subtle micro-teeth
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        ctx.fillStyle = i % 4 === 0 ? '#7efcf2' : 'rgba(255, 224, 162, 0.62)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * mid, Math.sin(a) * mid, i % 4 === 0 ? 2.8 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer tooth at top zenith
      this._drawRingKeystone(ctx, 0, -outer + 1, 4.6, this.aligned, time + 1.4);

      ctx.restore();
    }

    _drawRingKeystone(ctx, x, y, size, aligned, time) {
      const pulse = 0.72 + 0.28 * Math.sin(time * 3.4);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = aligned ? `rgba(255, 232, 152, ${pulse})` : `rgba(68, 245, 232, ${pulse})`;
      ctx.shadowColor = aligned ? '#ffcf66' : '#38f0e2';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.25);
      ctx.lineTo(size * 0.85, 0);
      ctx.lineTo(0, size * 1.1);
      ctx.lineTo(-size * 0.85, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawCentralCore(ctx, R, time) {
      const coreR = R * 0.34;
      const pulse = 0.84 + 0.16 * Math.sin(time * 2.1);

      ctx.save();
      // Deep lens recess
      const well = ctx.createRadialGradient(0, 0, coreR * 0.08, 0, 0, coreR);
      well.addColorStop(0, this.aligned ? '#fff6cf' : '#d2fffc');
      well.addColorStop(0.26, this.aligned ? '#4ff8e8' : '#26d7d6');
      well.addColorStop(0.62, '#0a4d68');
      well.addColorStop(1, '#031521');
      ctx.fillStyle = well;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Clip inside core glass
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 0.96, 0, Math.PI * 2);
      ctx.clip();

      // Rotating wireframe longitude/latitude sphere projection
      ctx.strokeStyle = `rgba(182, 255, 250, ${0.28 + this.alignmentPulse * 0.25})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const phase = time * 0.45 + (i * Math.PI) / 4;
        const rx = Math.abs(Math.cos(phase)) * coreR * 0.88;
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(2, rx), coreR * 0.88, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      [-0.45, 0, 0.45].forEach((lat) => {
        ctx.beginPath();
        ctx.ellipse(0, lat * coreR * 0.82, coreR * Math.cos(lat * 1.15) * 0.92, coreR * 0.14, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Mechanical iris aperture blades opening on game start
      const blades = 6;
      const bladeReach = (1 - this.irisOpen * 0.68) * coreR * 0.62;
      ctx.fillStyle = 'rgba(14, 30, 38, 0.82)';
      ctx.strokeStyle = 'rgba(218, 178, 108, 0.45)';
      ctx.lineWidth = 1;
      for (let i = 0; i < blades; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / blades + (1 - this.irisOpen) * 0.4);
        ctx.beginPath();
        ctx.moveTo(coreR * 1.1, -coreR * 0.22);
        ctx.lineTo(coreR * 1.1, coreR * 0.65);
        ctx.lineTo(coreR * 0.95 - bladeReach, coreR * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Specular glass dome sheen sweep
      const glass = ctx.createLinearGradient(-coreR, -coreR, coreR * 0.6, coreR * 0.7);
      glass.addColorStop(0, 'rgba(235, 255, 255, 0.34)');
      glass.addColorStop(0.28, 'rgba(180, 248, 255, 0.08)');
      glass.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      glass.addColorStop(1, 'rgba(56, 240, 226, 0.14)');
      ctx.fillStyle = glass;
      ctx.fillRect(-coreR, -coreR, coreR * 2, coreR * 2);

      ctx.restore(); // end clip

      // Subtle glowing core aura
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR * 1.25);
      glow.addColorStop(0, `rgba(110, 255, 248, ${0.38 * pulse})`);
      glow.addColorStop(0.5, `rgba(40, 198, 224, ${0.14 * pulse})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Delicate magnetic compass needle tracking cursor
      ctx.save();
      ctx.rotate(this.needleAngle + Math.PI / 2);
      // North luminous pointer
      ctx.fillStyle = '#ffe5aa';
      ctx.beginPath();
      ctx.moveTo(0, -coreR * 0.74);
      ctx.lineTo(4.2, 0);
      ctx.lineTo(-4.2, 0);
      ctx.closePath();
      ctx.fill();
      // South shadowed counter-pointer
      ctx.fillStyle = '#255c6e';
      ctx.beginPath();
      ctx.moveTo(0, coreR * 0.56);
      ctx.lineTo(3.6, 0);
      ctx.lineTo(-3.6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Brass bezel collar & center jewel
      ctx.strokeStyle = '#d4a65f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#182c36';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7efcf2';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawBallastChambers(ctx, R, time) {
      const dist = R * 1.12;
      const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
      const tankW = Math.max(22, R * 0.145);
      const tankH = Math.max(46, R * 0.305);
      const venting = this.ventTimer > 0;

      angles.forEach((a, idx) => {
        const tx = Math.cos(a) * dist;
        const ty = Math.sin(a) * dist;

        ctx.save();
        // Brass mounting pipe connecting chamber ring to ballast tank
        ctx.strokeStyle = '#5e4526';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.96, Math.sin(a) * R * 0.96);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.translate(tx, ty);

        // Tank shadow backing
        ctx.fillStyle = '#030d15';
        this._roundRect(ctx, -tankW / 2, -tankH / 2, tankW, tankH, 6);
        ctx.fill();

        // Sight-glass clipped liquid level (slightly varied per chamber for organic balance feel)
        ctx.save();
        this._roundRect(ctx, -tankW / 2 + 2.5, -tankH / 2 + 6, tankW - 5, tankH - 12, 4);
        ctx.clip();

        const localBias = Math.sin(time * 0.9 + idx * 1.4) * 0.04;
        const level = Math.min(0.95, Math.max(0.08, this.ballastLevel + localBias));
        const innerH = tankH - 12;
        const waterTop = tankH / 2 - 6 - level * innerH;
        const wave = Math.sin(time * 2.8 + idx) * 2.2;

        const fluidGrad = ctx.createLinearGradient(0, waterTop, 0, tankH / 2);
        if (venting) {
          fluidGrad.addColorStop(0, 'rgba(255, 206, 118, 0.92)');
          fluidGrad.addColorStop(0.5, 'rgba(56, 224, 214, 0.78)');
          fluidGrad.addColorStop(1, 'rgba(12, 88, 116, 0.92)');
        } else {
          fluidGrad.addColorStop(0, 'rgba(118, 252, 246, 0.88)');
          fluidGrad.addColorStop(0.45, 'rgba(26, 172, 202, 0.78)');
          fluidGrad.addColorStop(1, 'rgba(8, 62, 92, 0.94)');
        }

        ctx.fillStyle = fluidGrad;
        ctx.beginPath();
        ctx.moveTo(-tankW / 2, tankH / 2);
        ctx.lineTo(-tankW / 2, waterTop + wave);
        ctx.quadraticCurveTo(0, waterTop - wave, tankW / 2, waterTop + wave);
        ctx.lineTo(tankW / 2, tankH / 2);
        ctx.closePath();
        ctx.fill();

        // Bright meniscus line
        ctx.strokeStyle = 'rgba(235, 255, 255, 0.82)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-tankW / 2, waterTop + wave);
        ctx.quadraticCurveTo(0, waterTop - wave, tankW / 2, waterTop + wave);
        ctx.stroke();

        // Rising internal bubbles inside sight glass
        const bubbles = this.tankBubbles[idx];
        ctx.fillStyle = 'rgba(225, 255, 255, 0.72)';
        for (let b = 0; b < bubbles.length; b++) {
          const bb = bubbles[b];
          const by = tankH / 2 - 6 - bb.v * level * innerH;
          const bx = bb.u * tankW;
          ctx.beginPath();
          ctx.arc(bx, by, bb.r * (venting ? 1.25 : 0.85), 0, Math.PI * 2);
          ctx.fill();
        }

        // Glass specular vertical highlight
        ctx.fillStyle = 'rgba(225, 250, 255, 0.16)';
        ctx.fillRect(-tankW * 0.34, -tankH / 2 + 6, tankW * 0.18, innerH);
        ctx.restore();

        // Protective brass cage & end caps
        ctx.strokeStyle = venting ? 'rgba(255, 198, 102, 0.9)' : 'rgba(218, 178, 108, 0.68)';
        ctx.lineWidth = 1.6;
        this._roundRect(ctx, -tankW / 2, -tankH / 2, tankW, tankH, 6);
        ctx.stroke();

        // Horizontal pressure straps
        [-0.22, 0.22].forEach((yf) => {
          ctx.strokeStyle = 'rgba(182, 138, 72, 0.58)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-tankW / 2, tankH * yf);
          ctx.lineTo(tankW / 2, tankH * yf);
          ctx.stroke();
        });

        // Brass top & bottom end caps
        ctx.fillStyle = '#5c4223';
        ctx.fillRect(-tankW / 2 - 2, -tankH / 2 - 3, tankW + 4, 8);
        ctx.fillRect(-tankW / 2 - 2, tankH / 2 - 5, tankW + 4, 8);

        // Glowing ballast diagnostic LED on top cap
        ctx.fillStyle = venting ? '#ffb64d' : '#38f0e2';
        ctx.beginPath();
        ctx.arc(0, -tankH / 2 + 1, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });
    }

    _drawZenithMarker(ctx, R, time) {
      const y = -R * 1.04;
      const pulse = 0.72 + 0.28 * Math.sin(time * 2.6);
      ctx.save();
      ctx.translate(0, y);
      ctx.fillStyle = this.aligned ? '#ffe69a' : '#f2d08f';
      ctx.shadowColor = this.aligned ? '#38f0e2' : 'rgba(255, 200, 110, 0.5)';
      ctx.shadowBlur = this.aligned ? 14 : 6;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(8, -2);
      ctx.lineTo(-8, -2);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#38f0e2';
      ctx.beginPath();
      ctx.arc(0, 2, 2.5, 0, Math.PI * 2);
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

  ns.ChamberBallastPlanisphere = ChamberBallastPlanisphere;
})(window.Nautilus = window.Nautilus || {});
