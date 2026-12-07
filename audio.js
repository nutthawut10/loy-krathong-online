/**
 * Procedural 3-Layer Night-River Soundscape Mixer & Ritual SFX (Web Audio API)
 * Layer 1: Pentatonic Harp/Kalimba
 * Layer 2: Gentle Lapping River Waves (LFO-modulated filtered pink noise)
 * Layer 3: Night Breeze Wind Chimes
 * + Ritual SFX: Paper Burn Crackles, Bamboo Fortune Shake, Wishing Shooting Star
 */
(function (global) {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.enabled = false;

      // Layer volumes (0.0 to 1.0)
      this.levels = {
        music: 0.75,
        water: 0.55,
        chime: 0.5
      };

      this.waterGain = null;
      this.waterSource = null;
      this.waterLfo = null;

      this.ambientTimer = null;
      this.chimeTimer = null;
      this.measureTimers = [];
      this.stepIdx = 0;

      this.melodyPattern = [
        [261.63, 392.0, 523.25, 659.25],
        [293.66, 440.0, 587.33, 659.25],
        [349.23, 440.0, 523.25, 783.99],
        [392.0, 493.88, 587.33, 659.25]
      ];

      this.windChimeNotes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];

      document.addEventListener('visibilitychange', () => {
        if (!this.enabled) return;
        if (document.hidden) {
          this.stopAmbience();
          if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
        } else {
          if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
          }
          this.startAmbience();
        }
      });
    }

    init() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return false;
          this.ctx = new AudioCtx();

          const compressor = this.ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
          compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
          compressor.connect(this.ctx.destination);
          this.master = compressor;
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          const p = this.ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
        return Boolean(this.ctx && this.master);
      } catch (_) {
        this.ctx = null;
        this.master = null;
        return false;
      }
    }

    ensureReady() {
      if (!this.enabled || document.hidden) return false;
      if (!this.ctx || !this.master) {
        if (!this.init()) return false;
      }
      if (this.ctx.state === 'suspended') {
        try {
          const p = this.ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
        return false;
      }
      return this.ctx.state === 'running';
    }

    setLayerVolume(layer, normalizedValue) {
      const v = Math.max(0, Math.min(1, Number(normalizedValue) || 0));
      this.levels[layer] = v;
      if (layer === 'water' && this.waterGain && this.ctx) {
        this.waterGain.gain.setTargetAtTime(this.enabled ? v * 0.055 : 0.0001, this.ctx.currentTime, 0.15);
      }
    }

    toggle(forceState) {
      this.init();
      if (!this.ctx) return false;
      this.enabled = typeof forceState === 'boolean' ? forceState : !this.enabled;
      if (this.enabled) {
        this.playChime(523.25, 0.11, 1.4);
        setTimeout(() => this.playChime(659.25, 0.09, 1.6), 130);
        this.startAmbience();
      } else {
        this.stopAmbience();
      }
      return this.enabled;
    }

    startWaterLayer() {
      if (!this.ctx || !this.master || this.waterSource) return;
      try {
        const sampleRate = this.ctx.sampleRate;
        const seconds = 4;
        const buffer = this.ctx.createBuffer(1, sampleRate * seconds, sampleRate);
        const data = buffer.getChannelData(0);

        // Pink-ish soft water noise
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < data.length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2) * 0.35;
        }

        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(360, this.ctx.currentTime);

        // Slow wave LFO modulating filter frequency
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.18, this.ctx.currentTime);
        lfoGain.gain.setValueAtTime(140, this.ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        gain.gain.setTargetAtTime(this.levels.water * 0.055, this.ctx.currentTime, 0.5);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);

        src.start();
        lfo.start();
        this.waterSource = src;
        this.waterLfo = lfo;
        this.waterGain = gain;
      } catch (_) {
        this.stopWaterLayer();
      }
    }

    stopWaterLayer() {
      if (this.waterSource) {
        try { this.waterSource.stop(); this.waterSource.disconnect(); } catch (_) {}
        this.waterSource = null;
      }
      if (this.waterLfo) {
        try { this.waterLfo.stop(); this.waterLfo.disconnect(); } catch (_) {}
        this.waterLfo = null;
      }
      if (this.waterGain) {
        try { this.waterGain.disconnect(); } catch (_) {}
        this.waterGain = null;
      }
    }

    startAmbience() {
      this.stopAmbience();
      this.startWaterLayer();

      const playMeasure = () => {
        if (!this.enabled || document.hidden) return;
        if (this.levels.music > 0.02) {
          const chord = this.melodyPattern[this.stepIdx % this.melodyPattern.length];
          this.stepIdx += 1;
          chord.forEach((freq, i) => {
            const t = setTimeout(() => {
              if (!this.enabled || document.hidden) return;
              const baseVol = (i === 0 ? 0.055 : 0.042) * this.levels.music;
              if (baseVol > 0.002) this.playChime(freq, baseVol, 2.8);
            }, i * 440);
            this.measureTimers.push(t);
          });
        }
        this.ambientTimer = setTimeout(playMeasure, 3600);
      };

      const scheduleWindChime = () => {
        if (!this.enabled || document.hidden) return;
        if (this.levels.chime > 0.02) {
          const count = 2 + Math.floor(Math.random() * 2);
          for (let i = 0; i < count; i++) {
            const t = setTimeout(() => {
              if (!this.enabled || document.hidden) return;
              const note = this.windChimeNotes[Math.floor(Math.random() * this.windChimeNotes.length)];
              this.playChime(note, 0.024 * this.levels.chime, 1.9);
            }, i * 190);
            this.measureTimers.push(t);
          }
        }
        this.chimeTimer = setTimeout(scheduleWindChime, 4200 + Math.random() * 3500);
      };

      this.ambientTimer = setTimeout(playMeasure, 700);
      this.chimeTimer = setTimeout(scheduleWindChime, 2100);
    }

    stopAmbience() {
      this.stopWaterLayer();
      if (this.ambientTimer) {
        clearTimeout(this.ambientTimer);
        this.ambientTimer = null;
      }
      if (this.chimeTimer) {
        clearTimeout(this.chimeTimer);
        this.chimeTimer = null;
      }
      while (this.measureTimers.length > 0) {
        clearTimeout(this.measureTimers.pop());
      }
    }

    playChime(freq, volume = 0.11, duration = 1.8) {
      if (!this.ensureReady()) return;
      try {
        const safeVol = Math.max(0.001, volume);
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const harmonic = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const harmGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        harmonic.type = 'triangle';
        harmonic.frequency.setValueAtTime(freq * 2, now);

        harmGain.gain.setValueAtTime(Math.max(0.0002, safeVol * 0.15), now);
        harmGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(safeVol, now + 0.028);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        harmonic.connect(harmGain);
        harmGain.connect(gain);
        gain.connect(this.master);

        osc.onended = () => {
          try {
            osc.disconnect();
            harmonic.disconnect();
            harmGain.disconnect();
            gain.disconnect();
          } catch (_) {}
        };

        osc.start(now);
        harmonic.start(now);
        osc.stop(now + duration + 0.05);
        harmonic.stop(now + duration + 0.05);
      } catch (_) {}
    }

    playWaterDrop() {
      if (!this.ensureReady()) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(270, now);
        osc.frequency.exponentialRampToValueAtTime(590, now + 0.1);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

        osc.connect(gain);
        gain.connect(this.master);
        osc.onended = () => {
          try {
            osc.disconnect();
            gain.disconnect();
          } catch (_) {}
        };
        osc.start(now);
        osc.stop(now + 0.2);
      } catch (_) {}
    }

    playPaperBurn() {
      if (!this.enabled || !this.ctx || !this.master || document.hidden) return;
      // Soft crackle + warm ascending release notes
      for (let k = 0; k < 6; k++) {
        setTimeout(() => this.playFireworkPop(0.045, 900 + Math.random() * 800), k * 140);
      }
      [440, 523.25, 659.25, 880].forEach((f, idx) => {
        setTimeout(() => this.playChime(f, 0.065, 1.8), 350 + idx * 160);
      });
    }

    playFortuneShake() {
      if (!this.ensureReady()) return;
      // Wooden bamboo clicks
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          if (!this.ensureReady()) return;
          try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320 + (i % 3) * 65, now);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
            osc.connect(gain);
            gain.connect(this.master);
            osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch (_) {} };
            osc.start(now);
            osc.stop(now + 0.06);
          } catch (_) {}
        }, i * 185);
      }
    }

    playShootingStar() {
      if (!this.enabled || document.hidden) return;
      [1046.5, 1318.5, 1567.98, 2093.0].forEach((freq, idx) => {
        setTimeout(() => this.playChime(freq, 0.05, 1.3), idx * 70);
      });
    }

    playLaunchSound() {
      if (!this.enabled || document.hidden) return;
      this.init();
      this.playWaterDrop();
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        setTimeout(() => this.playChime(freq, 0.09, 1.7), 80 + idx * 125);
      });
    }

    playPairJoinedSound() {
      if (!this.enabled || document.hidden) return;
      this.init();
      this.playWaterDrop();
      [523.25, 659.25, 783.99, 880.0, 1046.5].forEach((freq, idx) => {
        setTimeout(() => this.playChime(freq, 0.095, 2.1), 70 + idx * 115);
      });
    }

    playFireworkPop(vol = 0.095, centerFreq = 650) {
      if (!this.ensureReady()) return;
      try {
        const now = this.ctx.currentTime;
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.24);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(centerFreq + (Math.random() - 0.5) * 280, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.23);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        noise.onended = () => {
          try {
            noise.disconnect();
            filter.disconnect();
            gain.disconnect();
          } catch (_) {}
        };
        noise.start(now);
      } catch (_) {}
    }

    playCheerChime() {
      if (!this.enabled || document.hidden) return;
      this.init();
      this.playChime(783.99, 0.085, 0.9);
      setTimeout(() => this.playChime(1046.5, 0.07, 1.2), 95);
    }
  }

  global.SoundFX = new SoundEngine();
})(window);
