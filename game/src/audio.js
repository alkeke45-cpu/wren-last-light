// Every sound is synthesised with WebAudio: no audio files, no network. The context
// is created lazily on the first user gesture (browsers refuse audio before one), and
// every effect is a short envelope of oscillators or filtered noise.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let humNodes = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, filterFreq, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo !== null) filter.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(c.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (muted) this.stopHum();
      return muted;
    },
    click() {
      tone(660, 0.07, 'triangle', 0.12);
    },
    step() {
      noise(0.05, 0.05, 500);
    },
    pickup() {
      tone(523, 0.1, 'sine', 0.14);
      tone(784, 0.16, 'sine', 0.14, 0.08);
    },
    pour() {
      noise(0.9, 0.16, 900, 0, 240);
      tone(220, 0.5, 'sine', 0.05, 0.1, 140);
    },
    clunk() {
      tone(140, 0.12, 'square', 0.16, 0, 70);
      noise(0.08, 0.12, 400);
    },
    caw() {
      tone(880, 0.09, 'square', 0.07, 0, 620);
      tone(880, 0.12, 'square', 0.07, 0.14, 540);
    },
    strike() {
      noise(0.12, 0.2, 3200);
      tone(1800, 0.08, 'triangle', 0.08);
    },
    startHum() {
      if (muted || humNodes) return;
      const c = ensure();
      if (!c) return;
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 55;
      const g = c.createGain();
      g.gain.value = 0.0;
      g.gain.linearRampToValueAtTime(0.045, c.currentTime + 1.2);
      const lfo = c.createOscillator();
      lfo.frequency.value = 0.6;
      const lfoGain = c.createGain();
      lfoGain.gain.value = 0.015;
      lfo.connect(lfoGain).connect(g.gain);
      osc.connect(g).connect(c.destination);
      osc.start();
      lfo.start();
      humNodes = { osc, lfo, g };
    },
    stopHum() {
      if (!humNodes || !ctx) {
        humNodes = null;
        return;
      }
      const { osc, lfo, g } = humNodes;
      humNodes = null;
      try {
        g.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.4);
        osc.stop(ctx.currentTime + 0.5);
        lfo.stop(ctx.currentTime + 0.5);
      } catch {
        /* already stopped */
      }
    },
    win() {
      const notes = [523, 659, 784, 1047, 1319];
      notes.forEach((n, i) => tone(n, 0.5, 'triangle', 0.14, i * 0.13));
      tone(262, 1.4, 'sine', 0.08, 0.1);
      noise(1.2, 0.05, 2400, 0.1, 600);
    },
  };
}
