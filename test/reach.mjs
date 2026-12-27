// 全ステージを乱択探索し、ゴールと3つのボールに実際に到達できることを確かめる。
import { LEVELS } from '../js/levels.js';
import { newState, step } from '../js/sim.js';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
let bad = 0;
for (const L of LEVELS.filter((_, i) => !process.argv[2] || process.argv[2].split(",").includes(String(i + 1)))) {
  const cells = new Map(); const balls = [false, false, false]; let goal = null, far = 0;
  const key = S => `${Math.round(S.p.x)},${Math.round(S.p.y)},${S.boss ? S.boss.hp + (S.boss.st) : ''}`;
  const s0 = newState(L); cells.set(key(s0), { S: s0, n: 0 });
  const t0 = Date.now();
  while (Date.now() - t0 < 40000 && !(goal && balls.every(Boolean))) {
    let best = null;                                       // あまり訪れていない場所を優先
    const list = [...cells.values()];
    for (let i = 0; i < 6; i++) { const c = rnd() < .5 ? list[list.length - 1 - Math.floor(rnd() * Math.min(30, list.length))] : pick(list); if (!best || c.n < best.n) best = c; }
    best.n++; const S = structuredClone(best.S);
    for (let m = 0; m < 6 && !S.done; m++) {
      const x = pick([1, 1, 1, 0, -1]), j = rnd() < .6, d = rnd() < .25, n = 12 + Math.floor(rnd() * 60), dn = Math.floor(rnd() * n);
      const f = S.falls;
      for (let i = 0; i < n; i++) step(L, S, { x, jump: j, jumpHit: j && i === 0, dashHit: d && i === dn });
      if (S.falls !== f) break;
      S.balls.forEach((b, i) => { if (b) balls[i] = true; }); far = Math.max(far, S.p.x);
      if (S.done) { goal ??= S.t; break; }
      const k = key(S); if (!cells.has(k)) cells.set(k, { S: structuredClone(S), n: 0 });
    }
  }
  const ok = goal && balls.every(Boolean); if (!ok) bad++;
  console.log(ok ? 'OK ' : 'NG ', L.name, 'goal', goal?.toFixed(1), 'balls', balls.join(), 'farthest', far.toFixed(1), `${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
process.exit(bad ? 1 : 0);
