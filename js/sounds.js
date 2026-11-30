// Sound effects made with the Web Audio API (no audio files needed)
class SoundManager {
  constructor() { this.ctx = null; }

  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  tone(freq, start, duration, type = "sine", volume = 0.25) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    const t = this.ctx.currentTime + start;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration);
  }

  correct() { this.tone(660, 0, 0.15); this.tone(880, 0.12, 0.25); }
  wrong() { this.tone(220, 0, 0.2, "sawtooth"); this.tone(150, 0.18, 0.35, "sawtooth"); }
  timeUp() { this.tone(300, 0, 0.3, "square", 0.2); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.15, 0.3)); }
}

const sounds = new SoundManager();
