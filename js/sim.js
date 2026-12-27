// 描画に依存しないゲームロジック。S は構造化クローンできる素のデータだけを持つ。
export const DT = 1 / 120;
// 敵の速さ・当たり判定(半幅 hw, 高さ h)。spiky は踏めない
const FOE = {
  bot: { v: 2.2, hw: .75, h: .6 }, dust: { v: 1.5, hw: .5, h: .95 }, moth: { v: 2.4, hw: .5, h: .95 },
  duck: { v: 1.8, hw: .6, h: 1 }, burr: { v: 2.6, hw: .5, h: .95, spiky: true }, mouse: { v: 4.2, hw: .65, h: .7 },
  sock: { v: 1.6, hw: .45, h: 1.2 }, snowball: { v: 3.6, hw: .6, h: 1.2 }, crow: { v: 3.2, hw: .6, h: .8 },
};
const BOSS = { vacuum: { hw: 1.7, h: 1.7 }, robot: { hw: 1.2, h: 2.2 }, crow: { hw: 1.3, h: 1.6 } }, HOP = .85, SWOOP = 1.35;
const LEAF_HOLD = .7, LEAF_BACK = 3;
const G = 34, RUN = 8, JUMP = 15, DASH = 17, HW = 0.45, PH = 1.1;
const toward = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);

export function newState(L) {
  return {
    t: 0, done: false, biscuits: 0, balls: [false, false, false], taken: L.biscuits.map(() => false),
    broken: {}, fall: {}, cp: -1, falls: 0,
    p: { x: L.start, y: 0, vx: 0, vy: 0, face: 1, ground: 0, coyote: 0, buf: 0, dash: 0, cd: 0, air: true, hp: 3, inv: 0 },
    en: L.enemies.map(e => ({ x: (e.x0 + e.x1) / 2, y: e.y, dir: 1, dead: false })),
    boss: L.boss ? { x: L.boss.x, y: 0, st: 'sleep', tm: 0, dir: -1, hp: 3, n: 0, vx: 0 } : null,
  };
}
export function solidPos(s, t) {
  if (!s.move) return [s.x, s.y];
  const k = Math.sin(t * 2 * Math.PI / s.move.T + s.move.ph);
  if (s.move.swing) { const a = s.move.swing * k, R = s.move.R; return [s.x + R * Math.sin(a), s.y + R * (1 - Math.cos(a))]; }
  return [s.x + s.move.ax * k, s.y + s.move.ay * k];
}
export const lit = (s, t) => (t + s.blink.ph) % s.blink.T < s.blink.on;
export const solidOn = (S, s, i) => !S.broken[i] && !(s.blink && !lit(s, S.t)) && !(s.falls && S.t - S.fall[i] > LEAF_HOLD && S.t - S.fall[i] < LEAF_BACK) && !(s.gate && S.boss && S.boss.hp <= 0);

function respawn(L, S) {
  const c = S.cp >= 0 ? L.checkpoints[S.cp] : [L.start, 0];
  Object.assign(S.p, { x: c[0], y: c[1], vx: 0, vy: 0, dash: 0, inv: 1.5, ground: -1 });
  if (S.boss && S.boss.hp > 0) Object.assign(S.boss, { x: L.boss.x, y: 0, n: 0, st: 'sleep', dir: -1 });
}
function hurt(L, S, ev, dir) {
  const p = S.p; if (p.inv > 0) return;
  p.hp--; p.inv = 1.6; p.dash = 0; p.vx = dir * 7; p.vy = 8; ev.push(['hurt', p.x, p.y]);
  if (p.hp <= 0) { S.falls++; p.hp = 3; respawn(L, S); ev.push(['faint']); }
}
// inp: { x: -1..1, jump: 押下中, jumpHit: 押した瞬間, dashHit: 押した瞬間 }
export function step(L, S, inp, ev = []) {
  if (S.done) return ev;
  const p = S.p, t0 = S.t; S.t += DT;
  for (const k of ['coyote', 'buf', 'dash', 'cd', 'inv']) p[k] = Math.max(0, p[k] - DT);
  if (p.ground >= 0) {                                   // 動く足場に運ばれる
    const s = L.solids[p.ground];
    if (s.move) { const a = solidPos(s, t0), b = solidPos(s, S.t); p.x += b[0] - a[0]; p.y = b[1]; }
    if (s.belt) p.x += s.belt * DT;
    p.coyote = 0.1; p.air = true;
  }
  if (inp.jumpHit) p.buf = 0.12;
  if (inp.x) p.face = Math.sign(inp.x);
  if (inp.dashHit && p.cd <= 0 && p.air) { p.dash = 0.2; p.cd = 0.45; p.air = false; ev.push(['dash', p.x, p.y]); }
  if (p.dash > 0) { p.vx = p.face * DASH; p.vy = 0; }
  else {
    p.vx = toward(p.vx, inp.x * RUN, (p.ground < 0 ? 42 : L.solids[p.ground].slip ? 15 : 70) * DT);
    p.vy = Math.max(-22, p.vy - G * (p.vy > 0 && !inp.jump && !p.spring ? 2 : 1) * DT);
  }
  if (p.buf > 0 && p.coyote > 0) { p.vy = JUMP; p.buf = p.coyote = p.dash = 0; p.spring = false; ev.push(['jump', p.x, p.y]); }
  for (const [x, y, w, h] of L.steam)
    if (p.x > x && p.x < x + w && p.y >= y - .1 && p.y < y + h) { p.vy = Math.min(9, p.vy + 75 * DT); p.spring = true; }

  // 横方向
  p.x += p.vx * DT;
  if (L.wind && p.dash <= 0) for (const [x, y, w, h, v] of L.wind) if (p.x > x && p.x < x + w && p.y >= y - .1 && p.y < y + h) p.x += v * (p.ground >= 0 ? .5 : 1) * DT;
  L.solids.forEach((s, i) => {
    if (s.oneway || !solidOn(S, s, i)) return;
    if (p.x + HW > s.x && p.x - HW < s.x + s.w && p.y + PH > s.y - s.h && p.y < s.y - 0.02) {
      if (s.breakable && p.dash > 0) { S.broken[i] = true; ev.push(['break', s.x + s.w / 2, s.y - s.h / 2]); return; }
      const left = p.x < s.x + s.w / 2; p.x = left ? s.x - HW : s.x + s.w + HW;
      if (left ? p.vx > 0 : p.vx < 0) p.vx = 0;
    }
  });
  p.x = Math.max(-1, Math.min(L.end, p.x));
  // 縦方向
  const oy = p.y, was = p.ground; p.y += p.vy * DT; p.ground = -1;
  L.solids.forEach((s, i) => {
    if (!solidOn(S, s, i)) return;
    const [sx, sy] = solidPos(s, S.t), prev = solidPos(s, t0)[1];
    if (p.x + HW <= sx || p.x - HW >= sx + s.w) return;
    if (p.vy <= 0 && oy >= Math.min(prev, sy) - 0.06 && p.y <= sy) {
      p.y = sy;
      if (s.bouncy) { p.vy = 21; p.spring = true; p.air = true; ev.push(['boing', p.x, sy, i]); }
      else { if (was < 0 && p.vy < -6) ev.push(['land', p.x, sy]); p.vy = 0; p.ground = i; p.spring = false; if (s.falls && !(S.t - S.fall[i] < LEAF_BACK)) { S.fall[i] = S.t; ev.push(['rustle', p.x, sy]); } }
    } else if (!s.oneway && p.vy > 0 && oy + PH <= sy - s.h + 0.05 && p.y + PH > sy - s.h) { p.y = sy - s.h - PH; p.vy = 0; }
  });
  if (p.y < -7.5) { S.falls++; p.hp--; if (p.hp <= 0) p.hp = 3; respawn(L, S); ev.push(['faint']); return ev; }

  // 敵
  const bounce = () => { p.vy = inp.jump ? 15 : 10; p.spring = false; p.air = true; p.ground = -1; };
  L.enemies.forEach((d, i) => {
    const e = S.en[i]; if (e.dead) return;
    e.x += e.dir * FOE[d.type].v * DT;
    if (e.x > d.x1) { e.x = d.x1; e.dir = -1; } if (e.x < d.x0) { e.x = d.x0; e.dir = 1; }
    if (d.type === 'dust') e.y = d.y + Math.abs(Math.sin(S.t * 3 + i)) * 1.1;
    if (d.type === 'moth') e.y = d.y + Math.sin(S.t * 2.4 + i) * 0.7;
    if (d.type === 'sock') e.y = d.y + Math.abs(Math.sin(S.t * 2.6 + i)) * 2;
    if (d.type === 'crow') e.y = d.y + Math.sin(S.t * 2 + i) * 1.3;
    const { hw, h, spiky } = FOE[d.type];
    if (Math.abs(p.x - e.x) < hw + HW - .1 && p.y < e.y + h && p.y + PH > e.y + .1) {
      if (p.dash > 0) { e.dead = true; ev.push(['stomp', e.x, e.y, i]); }
      else if (!spiky && p.vy < 0 && oy > e.y + h * .4) { e.dead = true; bounce(); ev.push(['stomp', e.x, e.y, i]); }
      else hurt(L, S, ev, Math.sign(p.x - e.x) || 1);
    }
  });
  // ボス: vacuum は突進して壁に激突、robot は3回跳ねるとぜんまい切れ、crow は2回急降下すると地面で休む。その間(dizzy)だけ踏める
  const b = S.boss;
  if (b && b.hp > 0) {
    const B = L.boss, { hw, h } = BOSS[B.kind]; b.tm -= DT;
    if (b.st === 'sleep') { if (p.x > B.wake) { b.st = 'tell'; b.tm = 1.3; ev.push(['wake']); } }
    else if (b.st === 'tell') {
      if (B.kind === 'crow') b.y = Math.min(5, b.y + 7 * DT);
      if (b.tm <= 0) {
        b.st = 'charge';
        if (B.kind === 'robot') { b.tm = HOP; b.dir = Math.sign(p.x - b.x) || 1; b.vx = Math.max(-7, Math.min(7, (p.x - b.x) / HOP)); ev.push(['hop']); }
        if (B.kind === 'crow') {                         // プレイヤーの位置を中心に弧をえがく
          b.tm = SWOOP; b.dir = Math.sign(p.x - b.x) || 1; b.y0 = b.y; b.x0 = b.x;
          b.x1 = Math.max(B.left + hw, Math.min(B.right - hw, 2 * p.x - b.x)); if (Math.abs(b.x1 - b.x) < 5) b.x1 = Math.max(B.left + hw, Math.min(B.right - hw, b.x + b.dir * 9)); ev.push(['caw']);
        }
      }
    } else if (b.st === 'charge' && B.kind === 'robot') {
      const k = Math.min(1, 1 - b.tm / HOP); b.y = 4 * 3.4 * k * (1 - k);
      b.x = Math.max(B.left + hw, Math.min(B.right - hw, b.x + b.vx * DT));
      if (b.tm <= 0) {
        b.y = 0; b.n++; ev.push(['slam', b.x, 0]);
        if (p.ground >= 0 && p.y < .1 && Math.abs(p.x - b.x) < 4.5) hurt(L, S, ev, Math.sign(p.x - b.x) || 1);
        if (b.n >= 3) { b.n = 0; b.st = 'dizzy'; b.tm = 3; } else { b.st = 'tell'; b.tm = .3 + b.hp * .12; }
      }
    }
    else if (b.st === 'charge' && B.kind === 'crow') {
      const k = Math.min(1, 1 - b.tm / SWOOP); b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (.15 - b.y0) * 4 * k * (1 - k);
      if (b.tm <= 0) { if (++b.n >= 2) { b.n = 0; b.st = 'dizzy'; b.tm = 3.4; } else { b.st = 'tell'; b.tm = .4 + b.hp * .15; } }
    }
    else if (b.st === 'charge') {
      b.x += b.dir * (8.5 + (3 - b.hp) * 2) * DT;
      if (b.x < B.left + 1.7 || b.x > B.right - 1.7) {
        b.x = Math.max(B.left + 1.7, Math.min(B.right - 1.7, b.x)); b.dir *= -1; b.st = 'dizzy'; b.tm = 2.8; ev.push(['crash', b.x, 1]);
      }
    } else if (b.tm <= 0) { b.st = 'tell'; b.tm = 0.9; }
    else if (b.y > 0 && (b.y = Math.max(0, b.y - 9 * DT)) === 0) ev.push(['slump', b.x, 0]);
    if (Math.abs(p.x - b.x) < hw + HW - .15 && p.y < b.y + h && p.y + PH > b.y + .1) {
      if (p.vy < 0 && oy > b.y + h * .6) {
        bounce();
        if (b.st === 'dizzy') { b.hp--; b.st = 'tell'; b.tm = 1.2; if (B.kind === 'crow') p.inv = Math.max(p.inv, .9); ev.push([b.hp ? 'bosshit' : 'bossdown', b.x, h]); }
        else ev.push(['boing', p.x, b.y + h, -1]);
      } else if (b.st === 'charge' || b.st === 'tell') hurt(L, S, ev, Math.sign(p.x - b.x) || 1);
    }
  }
  for (const [x, y, w] of L.tacks)
    if (p.x + HW - .15 > x && p.x - HW + .15 < x + w && p.y < y + .5 && p.y > y - .5) hurt(L, S, ev, p.vx > 0 ? -1 : 1);

  // アイテム
  const near = (a, r) => Math.abs(p.x - a[0]) < r && Math.abs(p.y + .55 - a[1]) < r;
  L.biscuits.forEach((a, i) => {
    if (S.taken[i] || !near(a, .95)) return;
    S.taken[i] = true; S.biscuits++; ev.push(['biscuit', a[0], a[1]]);
    if (S.biscuits % 20 === 0 && p.hp < 3) { p.hp++; ev.push(['heal']); }
  });
  L.balls.forEach((a, i) => { if (!S.balls[i] && near(a, 1.05)) { S.balls[i] = true; ev.push(['ball', a[0], a[1]]); } });
  L.checkpoints.forEach((c, i) => {
    if (i > S.cp && Math.abs(p.x - c[0]) < 1 && Math.abs(p.y - c[1]) < 2) { S.cp = i; p.hp = 3; ev.push(['checkpoint', c[0], c[1]]); }
  });
  if (p.ground >= 0 && Math.abs(p.x - L.goal) < .7) { S.done = true; p.vx = 0; ev.push(['goal', p.x, p.y]); }
  return ev;
}
