/* ==========================================================================
   NAUTILUS PLANISPHERE — Bubbles, Bioluminescence, Plumes & Sonar Waves
   ========================================================================== */
(function (ns) {
  'use strict';

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  class ParticleSystem {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.bubbles = [];
      this.burstBubbles = [];
      this.spores = [];
      this.plumes = [];
      this.sonarWaves = [];
      this.ambientVentTimer = 0;

      this.resize(width, height, true);
    }

    resize(width, height, initial = false) {
      this.width = Math.max(1, width);
      this.height = Math.max(1, height);

      if (initial) {
        this.bubbles = [];
        this.spores = [];
        const bubbleCount = Math.min(82, Math.max(40, Math.floor((width * height) / 21000)));
        for (let i = 0; i < bubbleCount; i++) {
          this.bubbles.push(this._createAmbientBubble(true));
        }

        const sporeCount = Math.min(130, Math.max(65, Math.floor((width * height) / 13500)));
        for (let i = 0; i < sporeCount; i++) {
          this.spores.push(this._createSpore(true));
        }
      }
    }

    _createAmbientBubble(randomY) {
      const layer = Math.random(); // 0 = far, 1 = near foreground
      const radius = layer < 0.55 ? rand(1.4, 3.6) : layer < 0.88 ? rand(3.6, 7.2) : rand(7.5, 13.5);
      return {
        x: rand(0, this.width),
        y: randomY ? rand(0, this.height) : this.height + rand(12, 80),
        r: radius,
        vy: rand(18, 42) * (0.65 + layer * 0.85),
        wobbleFreq: rand(1.0, 2.6),
        wobbleAmp: rand(8, 26) * (0.5 + layer * 0.7),
        phase: rand(0, Math.PI * 2),
        alpha: layer < 0.5 ? rand(0.22, 0.45) : rand(0.38, 0.76),
        layer
      };
    }

    _createSpore(randomPos) {
      const huePick = Math.random();
      let color;
      if (huePick < 0.56) {
        color = { r: 70, g: 245, b: 235 }; // bioluminescent cyan
      } else if (huePick < 0.82) {
        color = { r: 64, g: 175, b: 240 }; // abyssal azure
      } else if (huePick < 0.94) {
        color = { r: 195, g: 255, b: 245 }; // pale plankton
      } else {
        color = { r: 255, g: 194, b: 102 }; // warm amber dust mote
      }

      const depth = Math.random();
      return {
        x: randomPos ? rand(0, this.width) : rand(-20, this.width + 20),
        y: randomPos ? rand(0, this.height) : rand(-20, this.height + 20),
        r: rand(1.0, 2.8) * (0.55 + depth * 0.75),
        vx: rand(-10, 12),
        vy: rand(-14, 8),
        phase: rand(0, Math.PI * 2),
        pulseSpeed: rand(0.8, 2.4),
        baseAlpha: rand(0.25, 0.82) * (0.55 + depth * 0.55),
        depth,
        color
      };
    }

    spawnBubbleBurst(x, y, count = 14, spread = 24, upwardBoost = 1) {
      for (let i = 0; i < count; i++) {
        this.burstBubbles.push({
          x: x + rand(-spread, spread),
          y: y + rand(-spread * 0.45, spread * 0.45),
          vx: rand(-48, 48),
          vy: -rand(45, 130) * upwardBoost,
          r: rand(1.8, 7.5),
          life: 0,
          maxLife: rand(1.8, 4.4),
          phase: rand(0, Math.PI * 2),
          wobbleFreq: rand(2.2, 4.6),
          alpha: rand(0.55, 0.92)
        });
      }
      // Cap burst bubbles for smooth performance
      if (this.burstBubbles.length > 260) {
        this.burstBubbles.splice(0, this.burstBubbles.length - 260);
      }
    }

    spawnThermalPlume(x, y, warm = true) {
      this.plumes.push({
        x: x + rand(-14, 14),
        y,
        vx: rand(-8, 12),
        vy: -rand(24, 52),
        r: rand(14, 34),
        grow: rand(12, 24),
        life: 0,
        maxLife: rand(3.8, 6.8),
        warm
      });
      if (this.plumes.length > 90) {
        this.plumes.shift();
      }
    }

    triggerSonarWave(x, y, maxRadius) {
      this.sonarWaves.push({
        x,
        y,
        r: 18,
        maxRadius: maxRadius || Math.hypot(this.width, this.height) * 0.65,
        speed: Math.max(360, this.width * 0.36),
        life: 0,
        alpha: 0.95
      });
    }

    update(dt, time, pointer, vents) {
      // Ambient bubbles drifting up with sinusoidal sway
      for (let i = 0; i < this.bubbles.length; i++) {
        const b = this.bubbles[i];
        b.y -= b.vy * dt;
        b.x += Math.sin(time * b.wobbleFreq + b.phase) * b.wobbleAmp * dt * 0.65;
        b.x += Math.sin(time * 0.25) * 6 * dt * (0.4 + b.layer);

        if (b.y < -b.r * 3) {
          this.bubbles[i] = this._createAmbientBubble(false);
        }
        if (b.x < -30) b.x = this.width + 25;
        if (b.x > this.width + 30) b.x = -25;
      }

      // Pressurized vent / ballast burst bubbles
      for (let i = this.burstBubbles.length - 1; i >= 0; i--) {
        const b = this.burstBubbles[i];
        b.life += dt;
        if (b.life >= b.maxLife || b.y < -30) {
          this.burstBubbles.splice(i, 1);
          continue;
        }
        b.vx *= Math.pow(0.28, dt);
        b.vy -= 22 * dt; // buoyancy acceleration
        b.vy = Math.max(b.vy, -190);
        b.x += (b.vx + Math.sin(time * b.wobbleFreq + b.phase) * 18) * dt;
        b.y += b.vy * dt;
      }

      // Bioluminescent spores / marine snow
      for (let i = 0; i < this.spores.length; i++) {
        const s = this.spores[i];
        const driftX = Math.sin(time * 0.4 + s.phase) * 10;
        const driftY = Math.cos(time * 0.35 + s.phase * 1.3) * 7;
        s.x += (s.vx + driftX) * dt;
        s.y += (s.vy + driftY) * dt;

        // Gentle cursor turbulence shimmer
        if (pointer && pointer.active) {
          const dx = s.x - pointer.x;
          const dy = s.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 18000 && distSq > 16) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / 134) * 32 * dt;
            s.x += (dx / dist) * push;
            s.y += (dy / dist) * push;
          }
        }

        if (s.x < -25) s.x = this.width + 20;
        if (s.x > this.width + 25) s.x = -20;
        if (s.y < -25) s.y = this.height + 20;
        if (s.y > this.height + 25) s.y = -20;
      }

      // Thermal plumes from vents
      if (vents && vents.length > 0) {
        this.ambientVentTimer += dt;
        if (this.ambientVentTimer >= 0.28) {
          this.ambientVentTimer = 0;
          const v = vents[Math.floor(Math.random() * vents.length)];
          this.spawnThermalPlume(v.x, v.y, true);
          if (Math.random() < 0.55) {
            this.spawnBubbleBurst(v.x, v.y - 4, 2, 10, 0.72);
          }
        }
      }

      for (let i = this.plumes.length - 1; i >= 0; i--) {
        const p = this.plumes[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.plumes.splice(i, 1);
          continue;
        }
        p.x += (p.vx + Math.sin(time * 0.9 + i) * 6) * dt;
        p.y += p.vy * dt;
        p.r += p.grow * dt;
      }

      // Sonar waves
      for (let i = this.sonarWaves.length - 1; i >= 0; i--) {
        const w = this.sonarWaves[i];
        w.life += dt;
        w.r += w.speed * dt;
        w.alpha = Math.max(0, 1 - w.r / w.maxRadius);
        if (w.r >= w.maxRadius) {
          this.sonarWaves.splice(i, 1);
        }
      }
    }

    drawPlumes(ctx) {
      for (let i = 0; i < this.plumes.length; i++) {
        const p = this.plumes[i];
        const t = p.life / p.maxLife;
        const alpha = Math.sin(t * Math.PI) * 0.14;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        if (p.warm && t < 0.38) {
          grad.addColorStop(0, `rgba(255, 132, 56, ${alpha * 1.15})`);
          grad.addColorStop(0.55, `rgba(38, 62, 74, ${alpha * 0.75})`);
        } else {
          grad.addColorStop(0, `rgba(28, 72, 92, ${alpha * 0.85})`);
        }
        grad.addColorStop(1, 'rgba(6, 20, 32, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawSpores(ctx, time, pointer, lightMode) {
      const modeBoost = lightMode === 'biolume' ? 1.48 : lightMode === 'flood' ? 0.82 : 1.0;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < this.spores.length; i++) {
        const s = this.spores[i];
        let pulse = 0.55 + 0.45 * Math.sin(time * s.pulseSpeed + s.phase);
        let alpha = s.baseAlpha * pulse * modeBoost;

        // Brighten near expanding sonar ring
        for (let k = 0; k < this.sonarWaves.length; k++) {
          const w = this.sonarWaves[k];
          const d = Math.hypot(s.x - w.x, s.y - w.y);
          if (Math.abs(d - w.r) < 38) {
            alpha = Math.min(1, alpha + w.alpha * 0.85);
          }
        }

        // Brighten softly near cursor
        if (pointer && pointer.active) {
          const d = Math.hypot(s.x - pointer.x, s.y - pointer.y);
          if (d < 150) {
            alpha = Math.min(1, alpha + (1 - d / 150) * 0.42);
          }
        }

        const glowR = s.r * (lightMode === 'biolume' ? 5.2 : 4.1);
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowR);
        grad.addColorStop(0, `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, ${alpha})`);
        grad.addColorStop(0.32, `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, ${alpha * 0.35})`);
        grad.addColorStop(1, `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing core
        ctx.fillStyle = `rgba(235, 255, 255, ${Math.min(1, alpha * 0.95)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawBubbles(ctx, layerFilter) {
      // ambient bubbles filtered by far/near so they interleave naturally with the planisphere
      for (let i = 0; i < this.bubbles.length; i++) {
        const b = this.bubbles[i];
        if (layerFilter === 'far' && b.layer >= 0.62) continue;
        if (layerFilter === 'near' && b.layer < 0.62) continue;
        this._drawSingleBubble(ctx, b.x, b.y, b.r, b.alpha);
      }

      if (layerFilter === 'near') {
        for (let i = 0; i < this.burstBubbles.length; i++) {
          const b = this.burstBubbles[i];
          const fade = 1 - b.life / b.maxLife;
          this._drawSingleBubble(ctx, b.x, b.y, b.r, b.alpha * Math.pow(fade, 0.7));
        }
      }
    }

    _drawSingleBubble(ctx, x, y, r, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Subtle translucent body fill
      const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r);
      grad.addColorStop(0, 'rgba(210, 255, 255, 0.28)');
      grad.addColorStop(0.65, 'rgba(65, 195, 225, 0.08)');
      grad.addColorStop(0.92, 'rgba(130, 240, 248, 0.38)');
      grad.addColorStop(1, 'rgba(195, 252, 255, 0.55)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Delicate outer rim
      ctx.strokeStyle = 'rgba(162, 246, 252, 0.52)';
      ctx.lineWidth = r > 5 ? 1.05 : 0.7;
      ctx.stroke();

      // Crescent specular glint
      if (r >= 2.2) {
        ctx.fillStyle = 'rgba(240, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.ellipse(x - r * 0.34, y - r * 0.34, r * 0.22, r * 0.13, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawSonarWaves(ctx) {
      if (this.sonarWaves.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.sonarWaves.length; i++) {
        const w = this.sonarWaves[i];
        // Outer soft halo ring
        ctx.strokeStyle = `rgba(56, 240, 226, ${w.alpha * 0.35})`;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp acoustic wave front
        ctx.strokeStyle = `rgba(175, 255, 250, ${w.alpha * 0.82})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();

        // Trailing echo ring
        if (w.r > 55) {
          ctx.strokeStyle = `rgba(38, 196, 224, ${w.alpha * 0.28})`;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([12, 16]);
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.r - 36, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }
  }

  ns.ParticleSystem = ParticleSystem;
})(window.Nautilus = window.Nautilus || {});
