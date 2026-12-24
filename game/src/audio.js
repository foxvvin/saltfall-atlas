// audio.js — procedural sound, no files: wind over salt, a plucked pentatonic
// melody that follows the hour, shell chimes, the deep bell of a lit lamp and
// the flap of canvas when the cart catches a gust. Starts on first input.

export class AtlasAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.nextNote = 0;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    if (typeof AudioContext === "undefined") return;
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(ctx.destination);
    this.startWind();
  }

  startWind() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = "bandpass";
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 0.55;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.05;
    source.connect(this.windFilter).connect(this.windGain).connect(this.master);
    source.start();
  }

  // Called every frame: wind loudness follows cart speed and storm, and a
  // sparse melody plucks notes from a sea-pentatonic scale.
  update(state) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const speed = state.driving ? Math.abs(state.cart.speed) : 0;
    const target = 0.035 + Math.min(0.16, speed / 2600) + (state.storm > 0 ? 0.14 : 0);
    this.windGain.gain.setTargetAtTime(target, ctx.currentTime, 0.4);
    this.windFilter.frequency.setTargetAtTime(360 + speed * 0.55 + (state.storm > 0 ? 320 : 0),
      ctx.currentTime, 0.4);
    if (ctx.currentTime >= this.nextNote && state.screen === "play") {
      this.pluckMelodyNote(state);
      const night = state.dayT > 0.84 || state.dayT < 0.22;
      this.nextNote = ctx.currentTime + (night ? 2.6 : 1.55) + Math.random() * 1.4;
    }
  }

  pluckMelodyNote(state) {
    const scale = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 4, 6, 5, 4, 2, 3, 1, 0];
    const freq = scale[pattern[this.step % pattern.length] % scale.length];
    this.step++;
    this.pluck(freq, state.driving ? 0.05 : 0.075, 1.9);
    if (this.step % 8 === 0) this.pluck(freq / 2, 0.05, 3.2);
  }

  pluck(freq, gain, decay) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, ctx.currentTime);
    env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + decay);
    osc.connect(env).connect(this.master);
    osc.start();
    osc.stop(ctx.currentTime + decay + 0.05);
  }

  chime() {
    if (!this.ctx || this.muted) return;
    this.pluck(1318.5, 0.09, 1.1);
    setTimeout(() => this.ctx && this.pluck(1760, 0.07, 1.3), 90);
  }

  lampBell() {
    if (!this.ctx || this.muted) return;
    for (const [freq, gain, decay] of [[196, 0.22, 4.5], [392, 0.12, 3.4], [587.33, 0.07, 2.4], [784, 0.05, 1.8]]) {
      this.pluck(freq, gain, decay);
    }
  }

  sailFlap() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 0.22;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.12;
    source.connect(filter).connect(gain).connect(this.master);
    source.start();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
