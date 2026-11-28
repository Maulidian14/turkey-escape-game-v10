// Gobble Run v10 — all sound is synthesized with WebAudio.
// No audio files, no network: a handful of tiny oscillators and noise
// bursts that answer the moment something happens in the game.

export class GameAudio {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  // Browsers only allow audio after a user gesture; create the context
  // lazily on the first input so the title screen stays silent.
  ensure() {
    if (!this.context) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.context = new AC();
    }
    if (this.context.state === 'suspended') this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + seconds);
    gain.gain.setValueAtTime(volume || 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  noise(seconds, volume) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const len = Math.floor(this.context.sampleRate * seconds);
    const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.context.createBufferSource();
    src.buffer = buffer;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume || 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    src.connect(gain);
    gain.connect(this.context.destination);
    src.start(now);
  }

  // The turkey's own warble: three quick descending gobbles.
  gobble() {
    if (!this.context || this.muted) return;
    [520, 430, 340].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.12, 'square', 0.08, f * 0.7), i * 90);
    });
  }

  jump() {
    this.tone(280, 0.18, 'sine', 0.12, 620);
  }

  doubleJump() {
    this.tone(420, 0.16, 'sine', 0.1, 840);
  }

  corn() {
    this.tone(880, 0.09, 'triangle', 0.14);
    setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.12), 70);
  }

  knifeThrow() {
    this.noise(0.18, 0.1);
    this.tone(900, 0.18, 'sawtooth', 0.05, 300);
  }

  hit() {
    this.noise(0.25, 0.25);
    this.tone(140, 0.3, 'sawtooth', 0.18, 60);
  }

  spotted() {
    this.tone(660, 0.12, 'square', 0.1);
    setTimeout(() => this.tone(660, 0.12, 'square', 0.1), 140);
  }

  hide() {
    this.tone(500, 0.2, 'sine', 0.1, 240);
  }

  stageClear() {
    [523, 659, 784].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'triangle', 0.12), i * 110);
    });
  }

  escaped() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.28, 'triangle', 0.14), i * 130);
    });
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.1), i * 170);
    });
  }
}
