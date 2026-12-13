/**
 * BrightSteps Audio Engine
 * Uses Web Audio API for 100% offline, zero-dependency sound effects & calming ambient sounds.
 * Avoids harsh buzzer tones; uses gentle, encouraging, harmonic frequencies.
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.8;
    this.ambientNodes = [];
    this.currentAmbient = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (this.muted && this.currentAmbient) {
      this.stopAmbient();
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  // Soft tactile bubble/button pop
  playPop() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

      gain.gain.setValueAtTime(0.3 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch (e) {
      console.warn('Audio playPop error:', e);
    }
  }

  // Cheerful pentatonic harp chime for success / star earned
  playSuccess() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0, now + idx * 0.1);
        gain.gain.linearRampToValueAtTime(0.25 * this.volume, now + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.5);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.55);
      });
    } catch (e) {
      console.warn('Audio playSuccess error:', e);
    }
  }

  // Gentle, warm encouragement chime (never a harsh buzzer or fail sound!)
  playGentleTryAgain() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const notes = [440, 392]; // A4 -> G4 soft descent
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);

        gain.gain.setValueAtTime(0.18 * this.volume, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 0.38);
      });
    } catch (e) {
      console.warn('Audio playGentleTryAgain error:', e);
    }
  }

  // Soft marimba bell for card selection
  playSelect() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5

      gain.gain.setValueAtTime(0.2 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {
      console.warn('Audio playSelect error:', e);
    }
  }

  // Calming ambient synthesizer sounds for the sensory room
  playAmbient(type) {
    this.stopAmbient();
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    this.currentAmbient = type;

    try {
      if (type === 'rain') {
        this.startRainSynth();
      } else if (type === 'waves') {
        this.startWavesSynth();
      } else if (type === 'chimes') {
        this.startChimesSynth();
      } else if (type === 'calm_drone') {
        this.startCalmDroneSynth();
      }
    } catch (e) {
      console.warn('Audio playAmbient error:', e);
    }
  }

  stopAmbient() {
    this.ambientNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) { }
    });
    this.ambientNodes = [];
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    this.currentAmbient = null;
  }

  // Synthesize gentle pink-filtered rain
  startRainSynth() {
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.3 * this.volume, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(this.ctx.destination);

    whiteNoise.start();
    this.ambientNodes.push(whiteNoise, filter, masterGain);
  }

  // Synthesize gentle ocean wave swell

  startWavesSynth() {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Generate ocean noise
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(
      1,
      bufferSize,
      ctx.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    // Continuous looping noise
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Smooth ocean sound filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);

    // Main volume
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14 * this.volume, now);

    // Slow wave movement
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, now);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.10 * this.volume, now);

    // Connect audio components
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    // Start audio
    noise.start();
    lfo.start();

    // Save nodes for Stop All Sounds
    this.ambientNodes.push(
      noise,
      filter,
      gain,
      lfo,
      lfoGain
    );
  }

  // Synthesize peaceful meditative warm chord drone

  startCalmDroneSynth() {
    const freqs = [130.81, 196.00, 261.63, 329.63];

    freqs.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const now = this.ctx.currentTime;

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(
        0.10 * this.volume,
        now + 1.5
      );

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();

      this.ambientNodes.push(osc, gain);
    });
  }


  // Synthesize random gentle meditative chimes
  startChimesSynth() {
    const chimeFreqs = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    const playRandomChime = () => {
      if (this.muted || !this.ctx || this.currentAmbient !== 'chimes') return;
      const freq = chimeFreqs[Math.floor(Math.random() * chimeFreqs.length)];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12 * this.volume, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 2.6);
    };

    playRandomChime();
    this.ambientTimer = setInterval(() => {
      playRandomChime();
    }, 1800 + Math.random() * 1200);
  }
}

// Global audio engine singleton
window.audioEngine = new AudioEngine();
