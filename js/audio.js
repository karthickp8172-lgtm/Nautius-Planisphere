/* ==========================================================================
   NAUTILUS PLANISPHERE — Procedural Web Audio Underwater Soundscape
   Pure Web Audio API synthesis (zero external assets required)
   ========================================================================== */
(function (ns) {
  'use strict';

  class AbyssalAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.enabled = false;
      this.initialized = false;
      this.muted = false;
      this.lastTickTime = 0;
    }

    init() {
      if (this.initialized) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.55;
        this.ambientGain.connect(this.masterGain);

        this._buildDrone();
        this._buildWaterBed();

        this.initialized = true;
        this.enabled = true;
      } catch (e) {
        // Ignore audio init errors silently if blocked by browser
      }
    }

    _buildDrone() {
      // Deep resonant abyssal hull drone
      const freqs = [38.89, 58.27, 77.78]; // D#1, A#1, D#2 (deep mysterious fifth)
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;

        filter.type = 'lowpass';
        filter.frequency.value = 110 + idx * 35;

        gain.gain.value = idx === 0 ? 0.16 : 0.055;

        // Subtle slow pitch drift LFO for organic underwater pressure feel
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 0.06 + idx * 0.025;
        lfoGain.gain.value = 0.4;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ambientGain);
        osc.start();
      });
    }

    _buildWaterBed() {
      // Filtered brown/pink-ish noise bed for abyssal current rumble
      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.025 * white) / 1.025;
        lastOut = output[i];
        output[i] *= 2.4;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 210;
      filter.Q.value = 1.4;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 85;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const gain = this.ctx.createGain();
      gain.gain.value = 0.28;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);
      source.start();
    }

    unlock() {
      if (!this.initialized) {
        this.init();
      }
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this._applyMuteState();
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (!this.muted && !this.initialized) {
        this.init();
      }
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
        this.ctx.resume().catch(() => {});
      }
      this._applyMuteState();
      return this.muted;
    }

    toggleMute() {
      return this.setMuted(!this.muted);
    }

    _applyMuteState() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0.0001 : 0.42, now, 0.25);
    }

    playSonarPing(intensity = 1) {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(1060, now + 1.8);

      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(2360, now);
      harmonic.frequency.exponentialRampToValueAtTime(2120, now + 0.9);

      filter.type = 'bandpass';
      filter.frequency.value = 1200;
      filter.Q.value = 2.5;

      const peak = 0.2 * intensity;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(0.0001, now);
      hGain.gain.linearRampToValueAtTime(peak * 0.22, now + 0.012);
      hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

      osc.connect(filter);
      harmonic.connect(hGain);
      hGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 2.5);
      harmonic.stop(now + 0.85);
    }

    playBallastVent() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const duration = 1.15;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(340, now + duration);
      filter.Q.value = 1.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + duration + 0.05);

      // Accompany with a cluster of subtle bubble pops
      for (let i = 0; i < 6; i++) {
        this.playBubblePop(now + 0.08 + Math.random() * 0.65, 0.55);
      }
    }

    playBubblePop(when, volScale = 1) {
      if (!this.enabled || this.muted || !this.ctx) return;
      const t = when || this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const baseFreq = 260 + Math.random() * 440;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.1, t + 0.08);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.05 * volScale, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.11);
    }

    playGearTick(pitchScale = 1) {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (now - this.lastTickTime < 0.06) return;
      this.lastTickTime = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(85 * pitchScale, now + 0.05);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.07);
    }

    playAlignmentChime() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [293.66, 440, 587.33, 880]; // D4 A4 D5 A5 celestial brass chord
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.07);

        gain.gain.setValueAtTime(0.0001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.09, now + i * 0.07 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 2.2);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 2.3);
      });
    }

    playNodeLock(pitchScale = 1) {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freqs = [392 * pitchScale, 587.33 * pitchScale];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.085, now + idx * 0.06 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.95);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 1.0);
      });
    }

    playPortalActivated() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      // Ascending celestial sky-portal fanfare (D major 9th shimmer)
      const notes = [293.66, 369.99, 440.0, 587.33, 659.25, 739.99, 880.0, 1174.66];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = i < 3 ? 'triangle' : 'sine';
        const t0 = now + i * 0.085;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(i < 4 ? 0.095 : 0.07, t0 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.4);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t0);
        osc.stop(t0 + 3.5);
      });

      // Soft airy portal shimmer wash
      const dur = 2.6;
      const buffer = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1900, now + dur);
      filter.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + dur + 0.05);
    }

    playPressureAlert() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.linearRampToValueAtTime(118, now + 0.28);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    playChamberFailure() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;

      // Deep hull pressure thud
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.9);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.28, now + 0.02);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      sub.connect(subG);
      subG.connect(this.masterGain);
      sub.start(now);
      sub.stop(now + 1.15);

      // Descending warning klaxon pulses
      [0, 0.32, 0.64].forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const f = this.ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now + offset);
        osc.frequency.linearRampToValueAtTime(135, now + offset + 0.25);
        f.type = 'lowpass';
        f.frequency.value = 620;
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(0.095, now + offset + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.28);
        osc.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.3);
      });

      // Emergency blowout hiss
      const dur = 1.6;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1800, now);
      filt.frequency.exponentialRampToValueAtTime(260, now + dur);
      filt.Q.value = 1.0;
      const hg = this.ctx.createGain();
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(0.18, now + 0.05);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filt);
      filt.connect(hg);
      hg.connect(this.masterGain);
      src.start(now);
      src.stop(now + dur + 0.05);
    }

    playThrusterDash() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dur = 0.42;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(1450, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(280, now + dur);
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + dur + 0.04);
    }

    playHazardHit(kind = 'obstacle') {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      if (kind === 'electric') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      } else if (kind === 'current') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(92, now + 0.25);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      }
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playCountdownTick(urgent = false) {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = urgent ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(urgent ? 980 : 660, now);
      osc.frequency.exponentialRampToValueAtTime(urgent ? 720 : 520, now + 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(urgent ? 0.11 : 0.06, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.12);

      if (urgent) {
        const osc2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1320, now + 0.11);
        g2.gain.setValueAtTime(0.0001, now + 0.11);
        g2.gain.linearRampToValueAtTime(0.065, now + 0.118);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
        osc2.connect(g2);
        g2.connect(this.masterGain);
        osc2.start(now + 0.11);
        osc2.stop(now + 0.22);
      }
    }

    playTimeBonus() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [587.33, 880, 1174.66].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }

    playGuardianHorn() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [65.41, 98.0].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 1.2);
        filt.type = 'lowpass';
        filt.frequency.value = 280;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
        osc.connect(filt);
        filt.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.4);
      });
    }

    playVictoryFanfare() {
      if (!this.enabled || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51];
      chord.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i < 4 ? 'triangle' : 'sine';
        const t = now + i * 0.095;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.095, t + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 4.3);
      });
    }
  }

  ns.AbyssalAudio = AbyssalAudio;
})(window.Nautilus = window.Nautilus || {});
