// 効果音とBGMをWebAudioで合成する。BGMは五音音階のランダムウォークから作る自動作曲。
let ac, out, on = true, timer, next = 0, beat = 0, tune = null;
export function start() {
  try { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); } ac.resume().catch(() => {}); } catch { ac = null; }
}
export function toggle() { on = !on; if (ac) out.gain.value = on ? .5 : 0; return on; }
function tone(f, t, d, { type = 'triangle', v = .2, to = f } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
}
function noise(t, d, v, f) {
  const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(out); s.start(t);
}
export function sfx(n) {
  if (!ac || !on) return; const t = ac.currentTime;
  ({
    jump() { tone(210, t, .16, { to: 430, v: .22 }); }, dash() { noise(t, .2, .6, 500); tone(130, t, .18, { type: 'sawtooth', to: 75, v: .12 }); },
    boing() { tone(140, t, .32, { to: 620, v: .25 }); }, stomp() { tone(300, t, .12, { type: 'square', to: 80, v: .14 }); noise(t, .1, .4, 900); },
    break() { noise(t, .28, 1, 420); noise(t + .05, .2, .6, 1400); }, hurt() { tone(720, t, .12, { to: 980, v: .2 }); tone(760, t + .13, .2, { to: 380, v: .2 }); },
    faint() { tone(420, t, .55, { to: 110, v: .22 }); }, biscuit() { tone(690 + Math.random() * 60, t, .07, { v: .13 }); noise(t, .05, .35, 2600); },
    ball() { [392, 494, 587, 880].forEach((f, i) => tone(f, t + i * .07, .22, { v: .16 })); }, checkpoint() { [330, 440, 554].forEach((f, i) => tone(f, t + i * .1, .25, { v: .18 })); },
    caw() { for (const k of [0, .2]) { tone(620, t + k, .16, { type: 'sawtooth', to: 400, v: .1 }); noise(t + k, .14, .3, 1300); } }, slam() { noise(t, .3, 1, 160); tone(95, t, .25, { to: 38, v: .3 }); }, hop() { tone(180, t, .3, { type: 'square', to: 420, v: .07 }); }, rustle() { noise(t, .22, .4, 1900); },
    wake() { tone(60, t, 1, { type: 'sawtooth', to: 210, v: .2 }); noise(t, .9, .5, 300); }, goal() { [349, 440, 523, 440, 698].forEach((f, i) => tone(f, t + i * .15, .4, { v: .17 })); },
  })[n]?.();
}
export function music(i) {
  clearInterval(timer); tune = null; if (i === null || !ac) return;
  let s = 91 + i * 57; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, sc = [[0, 2, 4, 7, 9], [0, 2, 5, 7, 9], [0, 3, 5, 7, 10]][[0, 1, 2, 1, 0, 2, 1, 2, 0][i]];
  let n = 5; const A1 = Array.from({ length: 32 }, (_, k) => { n = Math.max(1, Math.min(10, n + Math.floor(rnd() * 5) - 2)); return k % 2 && rnd() < .55 ? null : n; });
  tune = { root: [196, 220, 174.6, 246.9, 207.7, 233, 185, 261.6, 196][i], step: [.19, .165, .23, .2, .18, .15, .19, .24, .16][i], sc, mel: A1, bass: [0, 3, 1, 3] }; beat = 0; next = ac.currentTime + .1;
  const f = k => tune.root * 2 ** (Math.floor(k / 5) + tune.sc[k % 5] / 12);
  timer = setInterval(() => {
    if (next < ac.currentTime) next = ac.currentTime;
    while (tune && next < ac.currentTime + .25) {
      const b = beat % 32, bar = Math.floor(beat / 8) % 4, k = tune.mel[b];
      if (k !== null && Math.floor(beat / 32) % 4 !== 3) tone(f(k), next, tune.step * 1.7, { v: .06 });
      if (b % 4 === 0) tone(f(tune.bass[bar]) / 2, next, tune.step * 3, { type: 'sine', v: .15 });
      if (b % 4 === 2) { tone(f(tune.bass[bar] + 2), next, .12, { v: .035 }); noise(next, .04, .12, 5000); }
      beat++; next += tune.step;
    }
  }, 80);
}
