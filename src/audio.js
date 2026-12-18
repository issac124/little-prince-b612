/**
 * Dreamy Generative Music Box / Celesta Lullaby (Web Audio API)
 * Zero external audio files — purely synthesized warm storybook tones.
 */
class StarryMusicBox {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.step = 0;
    // Gentle French-waltz inspired Lydian/Major pentatonic melody notes (Hz)
    this.melody = [
      523.25, 659.25, 783.99, 987.77, 783.99, 659.25,
      587.33, 739.99, 880.00, 1174.66, 880.00, 739.99,
      493.88, 659.25, 783.99, 987.77, 880.00, 783.99,
      440.00, 523.25, 659.25, 783.99, 659.25, 523.25,
    ];
    this.bass = [261.63, 293.66, 246.94, 220.00];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, duration = 2.2, volume = 0.055, type = 'sine', delay = 0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle shimmering octave overtone for celesta timbre
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start() {
    this.ensureContext();
    this.isPlaying = true;
    const tick = () => {
      if (!this.isPlaying) return;
      const note = this.melody[this.step % this.melody.length];
      this.playTone(note, 2.4, 0.045, 'sine');
      if (this.step % 6 === 0) {
        const bassNote = this.bass[Math.floor(this.step / 6) % this.bass.length];
        this.playTone(bassNote, 3.6, 0.035, 'triangle');
      }
      this.step++;
      this.timer = window.setTimeout(tick, 620);
    };
    tick();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  playJumpChime() {
    if (!this.isPlaying && !this.ctx) return;
    this.ensureContext();
    const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    arp.forEach((f, i) => {
      this.playTone(f, 1.5, 0.04, 'sine', i * 0.07);
    });
  }

  playHopSparkle() {
    if (!this.isPlaying && !this.ctx) return;
    this.ensureContext();
    this.playTone(880, 0.65, 0.035, 'sine', 0);
    this.playTone(1174.66, 0.75, 0.028, 'sine', 0.05);
  }

  playShutter() {
    this.ensureContext();
    const now = this.ctx.currentTime;
    // Crisp mechanical shutter click + soft sparkle chime
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.06);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    this.playTone(1046.5, 0.55, 0.03, 'sine', 0.05);
  }
}

export const musicBox = new StarryMusicBox();
