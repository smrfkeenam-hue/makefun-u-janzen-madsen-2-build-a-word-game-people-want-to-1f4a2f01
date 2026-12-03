// audio.js — procedural WebAudio sounds for Opposite Rain. No audio files:
// every sound is a few oscillators shaped on the fly (rain patter, a bright
// catch chime that climbs with the streak, a dull splash for a wrong letter).

export class RainAudio {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  /** Create/resume the context; browsers require a user gesture first. */
  unlock() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === 'suspended') this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(frequency, seconds, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + seconds);
  }

  /** A correct catch: the chime climbs a scale as the streak grows. */
  catchLetter(streak) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];
    this.tone(scale[Math.min(streak, scale.length - 1)], 0.22, 'sine', 0.16);
    this.tone(scale[Math.min(streak, scale.length - 1)] * 2, 0.12, 'triangle', 0.05);
  }

  /** A wrong letter: a low, wet thud. */
  wrongLetter() {
    this.tone(196, 0.25, 'sine', 0.14, 98);
  }

  /** A needed letter hit a puddle. */
  splash() {
    this.tone(392, 0.18, 'triangle', 0.08, 147);
  }

  /** Round solved: a little three-note lift. */
  roundSolved() {
    [659.25, 783.99, 1046.5].forEach((frequency, i) => {
      setTimeout(() => this.tone(frequency, 0.3, 'sine', 0.14), i * 110);
    });
  }

  /** Run over, win or lose. */
  gameOver(won) {
    const notes = won ? [523.25, 659.25, 783.99, 1046.5] : [392, 329.63, 261.63];
    notes.forEach((frequency, i) => {
      setTimeout(() => this.tone(frequency, 0.42, 'triangle', 0.13), i * 170);
    });
  }
}
