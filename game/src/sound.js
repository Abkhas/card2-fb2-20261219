// Tiny WebAudio cues, made on the fly so the game loads no sound files.
let ctx = null;

function tone(freq, dur = 0.09, type = 'triangle', gain = 0.05, slide = 0) {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.linearRampToValueAtTime(freq + slide, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    /* no audio device: the game stays silent */
  }
}

export const sfx = {
  tick: () => tone(520, 0.05, 'sine', 0.03),
  play: () => tone(320, 0.1, 'triangle', 0.05, 90),
  deal: () => { tone(280, 0.08); setTimeout(() => tone(360, 0.08), 70); },
  spin: () => tone(240, 0.3, 'sawtooth', 0.03, 260),
  guard: () => tone(180, 0.12, 'square', 0.03),
  coin: () => { tone(880, 0.07, 'square', 0.03); setTimeout(() => tone(1180, 0.1, 'square', 0.03), 60); },
  impact: () => tone(140, 0.18, 'sine', 0.06, -60),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.05), i * 110)); },
  lose: () => { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.05), i * 140)); },
};
