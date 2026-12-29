/* ==========================================================================
   NAUTILUS PLANISPHERE — Active Crushing Depth Gradients & Pressure Waves
   Sweeping abyssal compression fronts that move across different sections
   of the screen. Players must reposition the 4-node planisphere and manage
   pressure before crushing gradients engulf critical chamber zones.
   ========================================================================== */
(function (ns) {
  'use strict';

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  class CrushingDepthSystem {
    constructor(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
      this.waves = [];
      this.spawnTimer = 1.6;
      this.waveCounter = 0;
      this.lastExposure = { level: 0, zone: 'clear', hitNodes: [], hubHit: false, depthM: 4218 };
    }

    resize(width, height) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);
    }

    reset() {
      this.waves = [];
      this.spawnTimer = 1.8;
      this.waveCounter = 0;
      this.lastExposure = { level: 0, zone: 'clear', hitNodes: [], hubHit: false, depthM: 4218 };
    }

    spawnWave(levelIndex = 0, forcedType = null) {
      const types = ['left-to-right', 'right-to-left', 'top-to-bottom', 'bottom-to-top'];
      const type = forcedType || types[this.waveCounter % types.length];
      this.waveCounter++;

      const horizontal = type === 'left-to-right' || type === 'right-to-left';
      const dim = horizontal ? this.width : this.height;
      // Wide dramatic gradient wall leaving generous navigable safe corridor!
      const thickness = Math.min(dim * (0.26 + levelIndex * 0.03), horizontal ? 390 : 270);
      const speed = (68 + levelIndex * 18) * rand(0.92, 1.12);

      let pos;
      let dir;
      if (type === 'left-to-right') { pos = -thickness * 0.85; dir = 1; }
      else if (type === 'right-to-left') { pos = this.width + thickness * 0.85; dir = -1; }
      else if (type === 'top-to-bottom') { pos = -thickness * 0.85; dir = 1; }
      else { pos = this.height + thickness * 0.85; dir = -1; }

      const depthM = Math.round(5200 + levelIndex * 480 + rand(0, 420));

      const wave = {
        id: this.waveCounter,
        type,
        horizontal,
        dir,
        pos, // center coordinate of the crushing wave front along its travel axis
        thickness,
        speed,
        phase: rand(0, Math.PI * 2),
        depthM,
        alpha: 0,
        telegraph: 0.9 // soft lead-in warning before full compression
      };
      this.waves.push(wave);
      return wave;
    }

    update(dt, time, isPlaying, levelIndex = 0, solved = false, failed = false) {
      if (!isPlaying || solved || failed) {
        // Fade active waves gracefully when level is won, failed, or on title screen
        for (let i = this.waves.length - 1; i >= 0; i--) {
          this.waves[i].alpha = Math.max(0, this.waves[i].alpha - dt * 1.4);
          if (this.waves[i].alpha <= 0.01) this.waves.splice(i, 1);
        }
        return this.waves;
      }

      const maxConcurrent = levelIndex >= 2 ? 2 : 1;
      const interval = levelIndex === 0 ? 7.6 : levelIndex === 1 ? 6.2 : 5.2;

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.waves.length < maxConcurrent) {
        this.spawnWave(levelIndex);
        this.spawnTimer = interval;
      }

      for (let i = this.waves.length - 1; i >= 0; i--) {
        const w = this.waves[i];
        w.phase += dt * 2.2;
        if (w.telegraph > 0) {
          w.telegraph = Math.max(0, w.telegraph - dt);
          w.alpha = Math.min(0.65, w.alpha + dt * 1.2);
          continue;
        }
        w.alpha = Math.min(1, w.alpha + dt * 1.8);
        w.pos += w.dir * w.speed * dt;

        const limit = w.horizontal ? this.width + w.thickness : this.height + w.thickness;
        if ((w.dir > 0 && w.pos > limit) || (w.dir < 0 && w.pos < -w.thickness)) {
          this.waves.splice(i, 1);
        }
      }

      return this.waves;
    }

    // Measure how deeply the crushing gradient overlaps the Hub & all 4 Star-Wheel Nodes
    computeExposure(planisphere) {
      if (!planisphere || this.waves.length === 0) {
        this.lastExposure = { level: 0, zone: 'clear', hitNodes: [], hubHit: false, depthM: 4218 };
        return this.lastExposure;
      }

      const pos = planisphere.getNodePositions();
      const testPoints = [
        { id: 'hub', x: pos.hub.x, y: pos.hub.y, r: pos.hub.r * 0.85, weight: 1.0 },
        { id: 'alpha', x: pos.alpha.x, y: pos.alpha.y, r: pos.alpha.r * 0.72, weight: 0.45 },
        { id: 'beta', x: pos.beta.x, y: pos.beta.y, r: pos.beta.r * 0.72, weight: 0.45 },
        { id: 'gamma', x: pos.gamma.x, y: pos.gamma.y, r: pos.gamma.r * 0.72, weight: 0.45 },
        { id: 'delta', x: pos.delta.x, y: pos.delta.y, r: pos.delta.r * 0.72, weight: 0.45 }
      ];

      let maxExposure = 0;
      let hubHit = false;
      let peakDepth = 4218;
      const hitNodes = [];

      for (let wi = 0; wi < this.waves.length; wi++) {
        const w = this.waves[wi];
        if (w.telegraph > 0.25) continue; // still telegraphing at edge
        const half = w.thickness * 0.5;

        testPoints.forEach((pt) => {
          const coord = w.horizontal ? pt.x : pt.y;
          const dist = Math.abs(coord - w.pos);
          if (dist < half + pt.r) {
            const pen = Math.max(0, Math.min(1, 1 - (dist - pt.r * 0.2) / (half + pt.r * 0.8)));
            const eff = pen * pt.weight * w.alpha;
            if (eff > 0.14) {
              if (pt.id === 'hub') hubHit = true;
              else if (!hitNodes.includes(pt.id)) hitNodes.push(pt.id);
              maxExposure = Math.max(maxExposure, Math.min(1, eff * (pt.id === 'hub' ? 1.15 : 0.92)));
              peakDepth = Math.max(peakDepth, Math.round(4218 + (w.depthM - 4218) * pen));
            }
          }
        });
      }

      const zone = maxExposure >= 0.58 || (hubHit && maxExposure >= 0.38)
        ? 'crushing'
        : maxExposure >= 0.16
          ? 'warning'
          : 'clear';

      this.lastExposure = { level: maxExposure, zone, hitNodes, hubHit, depthM: peakDepth };
      return this.lastExposure;
    }

    draw(ctx, time) {
      if (this.waves.length === 0) return;
      const W = this.width;
      const H = this.height;

      for (let i = 0; i < this.waves.length; i++) {
        const w = this.waves[i];
        const half = w.thickness * 0.5;
        const a = w.alpha;

        ctx.save();
        if (w.horizontal) {
          const x0 = w.pos - half;
          const x1 = w.pos + half;
          const grad = ctx.createLinearGradient(x0, 0, x1, 0);
          grad.addColorStop(0, 'rgba(6, 12, 28, 0)');
          grad.addColorStop(0.22, `rgba(14, 18, 46, ${0.46 * a})`);
          grad.addColorStop(0.5, `rgba(38, 12, 34, ${0.72 * a})`);
          grad.addColorStop(0.78, `rgba(14, 18, 46, ${0.46 * a})`);
          grad.addColorStop(1, 'rgba(6, 12, 28, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(x0, 0, w.thickness, H);

          // Undulating glowing crushing wave crest along leading & trailing edges
          this._drawVerticalEdgeWave(ctx, w.pos + w.dir * (half * 0.58), H, w.phase, a, w.dir, true);
          this._drawVerticalEdgeWave(ctx, w.pos - w.dir * (half * 0.58), H, w.phase + 1.5, a * 0.65, w.dir, false);

          // Etched depth-pressure label drifting across the wave core
          this._drawWaveTag(ctx, Math.max(84, Math.min(W - 84, w.pos)), H * 0.28, w.depthM, w.dir > 0 ? '→' : '←', a);
        } else {
          const y0 = w.pos - half;
          const y1 = w.pos + half;
          const grad = ctx.createLinearGradient(0, y0, 0, y1);
          grad.addColorStop(0, 'rgba(6, 12, 28, 0)');
          grad.addColorStop(0.22, `rgba(14, 18, 46, ${0.46 * a})`);
          grad.addColorStop(0.5, `rgba(38, 12, 34, ${0.72 * a})`);
          grad.addColorStop(0.78, `rgba(14, 18, 46, ${0.46 * a})`);
          grad.addColorStop(1, 'rgba(6, 12, 28, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, y0, W, w.thickness);

          this._drawHorizontalEdgeWave(ctx, w.pos + w.dir * (half * 0.58), W, w.phase, a, true);
          this._drawHorizontalEdgeWave(ctx, w.pos - w.dir * (half * 0.58), W, w.phase + 1.5, a * 0.65, false);

          this._drawWaveTag(ctx, W * 0.22, Math.max(100, Math.min(H - 120, w.pos)), w.depthM, w.dir > 0 ? '↓' : '↑', a);
        }

        // Subtle animated internal compression scanlines
        ctx.strokeStyle = `rgba(255, 102, 114, ${0.14 * a})`;
        ctx.lineWidth = 1;
        if (w.horizontal) {
          for (let k = -2; k <= 2; k++) {
            const lx = w.pos + k * (w.thickness * 0.16) + Math.sin(time * 2 + k) * 6;
            ctx.beginPath();
            ctx.moveTo(lx, 0);
            ctx.lineTo(lx, H);
            ctx.stroke();
          }
        } else {
          for (let k = -2; k <= 2; k++) {
            const ly = w.pos + k * (w.thickness * 0.16) + Math.sin(time * 2 + k) * 6;
            ctx.beginPath();
            ctx.moveTo(0, ly);
            ctx.lineTo(W, ly);
            ctx.stroke();
          }
        }

        ctx.restore();
      }
    }

    _drawVerticalEdgeWave(ctx, x, H, phase, alpha, dir, isLeading) {
      ctx.save();
      ctx.strokeStyle = isLeading ? `rgba(255, 96, 108, ${0.68 * alpha})` : `rgba(88, 178, 255, ${0.42 * alpha})`;
      ctx.lineWidth = isLeading ? 2.6 : 1.5;
      ctx.beginPath();
      const segs = 28;
      for (let i = 0; i <= segs; i++) {
        const y = (i / segs) * H;
        const wx = x + Math.sin(y * 0.015 + phase) * 14 * dir;
        if (i === 0) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawHorizontalEdgeWave(ctx, y, W, phase, alpha, isLeading) {
      ctx.save();
      ctx.strokeStyle = isLeading ? `rgba(255, 96, 108, ${0.68 * alpha})` : `rgba(88, 178, 255, ${0.42 * alpha})`;
      ctx.lineWidth = isLeading ? 2.6 : 1.5;
      ctx.beginPath();
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const x = (i / segs) * W;
        const wy = y + Math.sin(x * 0.012 + phase) * 14;
        if (i === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawWaveTag(ctx, x, y, depthM, arrow, alpha) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.92, alpha);
      const txt = `DEPTH WAVE ${arrow}  ${depthM.toLocaleString('en-US')} m`;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      const w = ctx.measureText(txt).width + 18;
      ctx.fillStyle = 'rgba(28, 10, 22, 0.82)';
      ctx.strokeStyle = 'rgba(255, 102, 114, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x - w / 2, y - 10, w, 20, 10) : ctx.rect(x - w / 2, y - 10, w, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff9ea6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, x, y + 0.5);
      ctx.restore();
    }

    // Highlight endangered nodes & central hub with pulsing compression warning arcs
    drawExposureWarnings(ctx, planisphere, time) {
      const exp = this.lastExposure;
      if (!exp || exp.zone === 'clear') return;
      const pos = planisphere.getNodePositions();
      const pulse = 0.65 + 0.35 * Math.sin(time * 10);

      ctx.save();
      if (exp.hubHit) {
        ctx.strokeStyle = `rgba(255, 78, 86, ${0.85 * pulse})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(pos.hub.x, pos.hub.y, pos.hub.r * 1.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      exp.hitNodes.forEach((id) => {
        const np = pos[id];
        if (!np) return;
        ctx.strokeStyle = `rgba(255, 110, 96, ${0.72 * pulse})`;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(np.x, np.y, np.r * 1.15, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  ns.CrushingDepthSystem = CrushingDepthSystem;
})(window.Nautilus = window.Nautilus || {});
