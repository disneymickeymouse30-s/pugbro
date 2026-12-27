import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LEVELS } from './levels.js';
import { DT, newState, step, solidPos, solidOn, lit } from './sim.js';
import * as M from './models.js';
import * as A from './audio.js';

const $ = id => document.getElementById(id);
const store = { get() { try { return JSON.parse(localStorage.getItem('mochimaru') || '{}'); } catch { return {}; } }, set(v) { try { localStorage.setItem('mochimaru', JSON.stringify(v)); } catch { /* 保存不可でも遊べる */ } } };
const rm = matchMedia('(prefers-reduced-motion: reduce)');

const r = new T.WebGLRenderer({ canvas: $('view'), antialias: true });
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping;
r.setPixelRatio(Math.min(devicePixelRatio, 2));
const env = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
const cam = new T.PerspectiveCamera(38, 1, .1, 120);

let mode = 'title', lv = 0, L, S, scene, W, sun, acc = 0, last = 0, shake = 0, overT = 0;
const look = new T.Vector3(), pos = new T.Vector3();
const inp = { left: false, right: false, jump: false, jumpHit: false, dashHit: false };
const clearInput = () => Object.keys(inp).forEach(k => { inp[k] = false; });

function load(i) {
  scene?.traverse(o => { if (o.isMesh) { if (!o.geometry.userData.keep) o.geometry.dispose(); for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } } });
  lv = i; L = LEVELS[i]; S = newState(L); scene = new T.Scene(); scene.environment = env;
  const th = L.theme, C = { living: [0xf6c58a, .35, 0xfff0d8, 0x9a5a3a, 1.2, 0xfff0cc, 2.9], kitchen: [0xcdebe5, .4, 0xffffff, 0x5fa39a, 1.2, 0xfff6e6, 2.6], bath: [0xd3ecf7, .45, 0xffffff, 0x7aa7c7, 1.25, 0xffffff, 2.5], garden: [0x8fd3f2, .4, 0xe9f7ff, 0x6d8a3c, 1.3, 0xfff0c4, 3.1], toy: [0xf7b7c0, .35, 0xfff1f4, 0x8a4b78, 1.25, 0xfff2dd, 2.7], closet: [0xdccbf0, .4, 0xfff5ff, 0x8a6a9a, 1.2, 0xfff0e0, 2.5], snow: [0xc4dcf2, .42, 0xf4faff, 0x8fa8cf, 1.3, 0xffeedd, 2.5], roof: [0xf08a5c, .35, 0xffc9a0, 0x6a3a72, 1.3, 0xffb878, 3], attic: [0x2a2147, .22, 0xa7a0ff, 0x40264a, 1.5, 0xbfd0ff, 2.6] }[th];
  scene.background = new T.Color(C[0]); scene.fog = new T.Fog(C[0], 32, 85); scene.environmentIntensity = C[1];
  scene.add(new T.HemisphereLight(C[2], C[3], C[4]));
  sun = new T.DirectionalLight(C[5], C[6]); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -14, near: 1, far: 60 }); scene.add(sun, sun.target);
  const add = (o, x, y, z = 0) => { o.position.set(x, y, z); scene.add(o); return o; };
  scene.add(M.makeRoom(th, L.end));
  W = {
    solids: L.solids.map((s, k) => add(M.makeSolid(s, th, k), s.x, s.y)),
    en: L.enemies.map(e => add(M.makeEnemy(e.type), e.x0, e.y)),
    bis: L.biscuits.map(b => add(M.makeBiscuit(), b[0], b[1])), balls: L.balls.map(b => add(M.makeBall(), b[0], b[1])),
    cps: L.checkpoints.map(c => add(M.makeBowl(), c[0], c[1], -1)), bed: add(M.makeBed(), L.goal, 0),
    wind: [], boss: L.boss && add(M.makeBoss(L.boss.kind), L.boss.x, 0), pug: add(M.makePug(), S.p.x, S.p.y), puffs: [], steam: [],
  };
  L.tacks.forEach(t => add(M.makeTacks(t[2]), t[0], t[1]));
  L.steam.forEach(([x, y, w, h]) => {
    M.mesh(new T.CylinderGeometry(w * .55, w * .62, .3, 32), M.mat(0x39424e, { metalness: .5, roughness: .3 }), x + w / 2, y + .08, 0, scene);
    for (let k = 0; k < 16; k++) { const m = new T.Mesh(puffGeo, new T.MeshStandardMaterial({ color: th === 'garden' ? 0x7fd0ff : 0xffffff, transparent: true, depthWrite: false })); scene.add(m); W.steam.push({ m, x: x + w / 2, y, h, k: k / 16 }); }
  });
  (L.wind || []).forEach(([x, y, w, h, v]) => {          // 風の向きを示すすじ
    for (let k = 0; k < 14; k++) { const m = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.scale.set(.75, .035, .035); scene.add(m); W.wind.push({ m, x, y: Math.max(.2, y) + (k * 5 % 14) / 14 * (h - 1), w, v, k: k / 14, z: (k % 5) * .7 - 1.4 }); }
  });
  if (th === 'snow') for (let k = 0; k < 110; k++) { const m = new T.Mesh(puffGeo, flakeMat); m.scale.setScalar(.04 + (k % 4) * .02); scene.add(m); (W.flakes ??= []).push({ m, a: k * 7.31 % 34, b: k * 3.77 % 18, z: (k * 1.9 % 9) - 6, s: 1 + (k % 5) * .3 }); }
  if (th === 'attic') { W.lamp = new T.PointLight(0xffc27a, 38, 15, 1.7); scene.add(W.lamp); }
  acc = 0; camera(1, true); hud();
}
const flakeMat = new T.MeshBasicMaterial({ color: 0xffffff });
const puffGeo = new T.SphereGeometry(1, 12, 10); puffGeo.userData.keep = true;
function puff(x, y, n, color, sp = 3, size = .2) {
  if (rm.matches) n = Math.min(n, 3);
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(puffGeo, new T.MeshStandardMaterial({ color, transparent: true })), a = Math.random() * 6.28;
    m.position.set(x, y, Math.random() * 1.4 - .4); scene.add(m);
    W.puffs.push({ m, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + 1.5, vz: Math.random() * 2, t: 0, life: .4 + Math.random() * .35, s: size * (.6 + Math.random() * .8) });
  }
}
const EV = {
  jump: e => { A.sfx('jump'); puff(e[1], e[2], 4, 0xffffff, 1.5, .13); W.pug.userData.sq = -.6; },
  land: e => { puff(e[1], e[2] + .1, 5, 0xffffff, 2, .14); W.pug.userData.sq = .8; },
  dash: e => { A.sfx('dash'); puff(e[1], e[2] + .6, 7, 0xffffff, 2, .16); },
  boing: e => { A.sfx('boing'); W.pug.userData.sq = -.8; const c = W.solids[e[3]]?.userData.cush; if (c) c.userData.q = 1; },
  stomp: e => { A.sfx('stomp'); puff(e[1], e[2] + .4, 12, { bot: 0xffc93c, dust: 0xb7afc4, moth: 0xffb3d1, duck: 0xffd23f, burr: 0x8a5a2b, mouse: 0x7fb7e8, sock: 0xf2879b, snowball: 0xffffff, crow: 0x3a3550 }[L.enemies[e[3]].type], 5); W.en[e[3]].userData.die = .35; shake = .12; },
  break: e => { A.sfx('break'); puff(e[1], e[2], 16, 0xc79a63, 7, .24); shake = .22; },
  hurt: () => { A.sfx('hurt'); shake = .3; }, faint: () => { A.sfx('faint'); camera(1, true); clearInput(); },
  biscuit: e => { A.sfx('biscuit'); puff(e[1], e[2], 3, 0xffd45e, 2.5, .09); }, heal: () => { A.sfx('ball'); toast('ビスケットパワーで元気回復！'); },
  ball: e => { A.sfx('ball'); puff(e[1], e[2], 14, 0xcdf03a, 5, .15); toast('お気に入りボールを見つけた！'); },
  checkpoint: e => { A.sfx('checkpoint'); puff(e[1], e[2] + 1, 10, 0xffc93c, 3, .13); toast('ごはんで元気まんたん！ ここから再開できるよ'); },
  wake: () => { A.sfx('wake'); toast(`${L.boss.name}だ！ ${L.boss.hint}`); }, crash: e => { A.sfx('break'); shake = .5; puff(e[1], 1, 14, 0xffffff, 6); },
  caw: () => A.sfx('caw'), slump: e => { A.sfx('break'); puff(e[1], .3, 14, 0x4a4468, 4, .2); },
  hop: () => A.sfx('hop'), rustle: e => { A.sfx('rustle'); puff(e[1], e[2], 4, 0x7cc04b, 2, .12); },
  slam: e => { A.sfx('slam'); shake = .45; for (const d of [-3.4, -1.7, 0, 1.7, 3.4]) puff(e[1] + d, .2, 4, 0xffffff, 3, .24); },
  bosshit: e => { A.sfx('stomp'); shake = .4; puff(e[1], 1.6, 18, 0xffc93c, 7); }, bossdown: e => { A.sfx('goal'); shake = .7; puff(e[1], 1.2, 40, 0xff9d5c, 9, .35); toast('やったね！ ゲートがひらいたよ'); },
  goal: () => { A.sfx('goal'); overT = 1.6; },
};
let toastT; function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2600); }
const time = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let hudKey = '';
function hud() {
  const k = [S.p.hp, S.biscuits, S.balls, time(S.t), lv].join(); if (k === hudKey) return; hudKey = k;
  $('hp').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < S.p.hp ? 'on' : ''}"><ellipse cx="12" cy="16" rx="6" ry="5"/><ellipse cx="4.5" cy="11" rx="2.4" ry="3"/><ellipse cx="9" cy="6" rx="2.4" ry="3.2"/><ellipse cx="15" cy="6" rx="2.4" ry="3.2"/><ellipse cx="19.5" cy="11" rx="2.4" ry="3"/></svg>`).join('');
  $('hp').setAttribute('aria-label', `体力 ${S.p.hp} / 3`);
  $('bis').textContent = `ビスケット ${S.biscuits}`; $('bal').innerHTML = S.balls.map(b => `<i class="${b ? 'on' : ''}"></i>`).join(''); $('time').textContent = time(S.t);
}
function show(m) { mode = m; document.body.dataset.mode = m; clearInput(); }
function stages() {
  const d = store.get(), open = Math.max(d.open || 0, ...LEVELS.map((_, i) => d['s' + i] ? i + 1 : 0));
  $('stages').innerHTML = LEVELS.map((l, i) => { const q = d['s' + i]; return `<button data-i="${i}" class="${l.theme}" ${i > open ? 'disabled' : ''}><b>${i + 1}. ${l.name}</b><span>${i > open ? 'まだひみつ' : q ? `ボール ${q.balls}/3　${time(q.time)}` : 'まだこれから'}</span></button>`; }).join('');
}
function title() { stages(); if (lv !== 0 || !S || S.t > 0) load(0); show('title'); A.music(null); }
function play(i) { A.start(); load(i); show('play'); A.music(i); toast(i ? L.hint || L.name : '走って、ジャンプして、ふかふかベッドをめざそう'); }
function clear() {
  const d = store.get(), o = d['s' + lv], n = S.balls.filter(Boolean).length;
  d['s' + lv] = { balls: Math.max(n, o?.balls || 0), time: Math.min(S.t, o?.time || 1e9) }; d.open = Math.max(d.open || 0, Math.min(LEVELS.length - 1, lv + 1)); store.set(d);
  const end = lv === LEVELS.length - 1; $('ct').textContent = end ? 'ぜんぶクリア！ おやすみ、さきち' : 'すやすや… ステージクリア！';
  $('cr').textContent = `ビスケット ${S.biscuits}/${L.biscuits.length}　ボール ${n}/3　タイム ${time(S.t)}　やりなおし ${S.falls}回`;
  $('next').hidden = end; show('clear'); A.music(null);
}
function pause(on) { if (on && mode === 'play' && !S.done) { show('pause'); A.music(null); } else if (!on && mode === 'pause') { show('play'); A.music(lv); } }

function camera(dt, snap) {
  const p = S.p, asp = cam.aspect, far = asp < .8 ? 25 : asp < 1.3 ? 21 : 17.5;
  if (mode === 'title') { const wide = asp > 1; look.set(p.x + (wide ? -1.3 : 0), wide ? .95 : -1.3, 0); pos.set(p.x + (wide ? .1 : 1.2), 1.9, wide ? 5.6 : 11); }
  else {
    const boss = S.boss && S.boss.hp > 0 && S.boss.st !== 'sleep', tx = boss ? T.MathUtils.lerp(p.x, (L.boss.left + L.boss.right) / 2, .6) : p.x + 2.2 * Math.min(1, asp) + p.vx * .16, ty = S.done ? p.y - .9 : Math.max(-1, p.y) + 1.6;
    const k = snap ? 1 : 1 - Math.exp(-dt * 5); look.x += (tx - look.x) * k; look.y += (ty - look.y) * (snap ? 1 : 1 - Math.exp(-dt * 3.5)); look.z = 0;
    pos.set(look.x - .6, look.y + 2.4, S.done ? far * .62 : far + (boss ? 3 : 0));
  }
  cam.position.lerp(pos, snap || mode === 'title' ? 1 : 1 - Math.exp(-dt * 9)); const q = rm.matches ? 0 : shake; cam.position.x += (Math.random() - .5) * q; cam.position.y += (Math.random() - .5) * q; shake = Math.max(0, shake - dt * 1.6);
  cam.lookAt(look);
}
function draw(dt, now) {
  const p = S.p, t = now, U = W.pug.userData;
  W.pug.position.set(p.x, p.y + (S.done ? .22 : 0), 0); W.pug.visible = !(p.inv > 0 && mode === 'play' && Math.sin(t * 38) > .35);
  M.animatePug(W.pug, p, t, dt, S.done);
  if (S.done) { U.legs.forEach((l, i) => { l.rotation.z = i < 2 ? 1.4 : -1.4; }); U.g.position.y = -.2; U.head.position.y = .8 + Math.sin(t * 2) * .02; }
  if (p.dash > 0 && Math.random() < .5) puff(p.x - p.face * .6, p.y + .5, 1, 0xffffff, .6, .16);
  L.solids.forEach((s, i) => {
    const o = W.solids[i]; if (s.move) { const [x, y] = solidPos(s, S.t); o.position.set(x, y, 0); if (s.move.swing) o.userData.arm.rotation.z = s.move.swing * Math.sin(S.t * 2 * Math.PI / s.move.T + s.move.ph); }
    if (s.blink) { const on = lit(s, S.t), left = s.blink.on - (S.t + s.blink.ph) % s.blink.T, u = o.userData; u.lamp.emissiveIntensity = !on ? 0 : left < .8 && Math.sin(t * 28) > 0 ? .25 : 1; u.lamp.opacity = on ? 1 : .22; u.top.visible = on; }
    if (s.falls) { const a = S.t - S.fall[i], k = a > .7 && a < 3 ? a - .7 : 0; o.position.y = s.y - k * k * 9; o.rotation.z = a < .7 ? Math.sin(t * 45) * .03 : k * .5; o.visible = k < 1.3; }
    if (s.belt && mode === 'play') o.userData.belt.offset.x -= s.belt * dt / 1.2;
    if (s.breakable) o.visible = !S.broken[i]; if (s.gate && !solidOn(S, s, i)) o.position.y = Math.max(-8, o.position.y - dt * 9);
    const c = o.userData.cush; if (c?.userData.q) { const q = c.userData.q = Math.max(0, c.userData.q - dt * 2.2); c.scale.y = 1 - Math.sin(q * 14) * q * .4; }
  });
  L.enemies.forEach((d, i) => {
    const e = S.en[i], o = W.en[i], u = o.userData;
    if (e.dead) { u.die = Math.max(0, (u.die ?? 0) - dt); o.visible = u.die > 0; o.scale.set(1.3, Math.max(.05, u.die), 1.3); return; }
    o.position.set(e.x, e.y, 0); const yaw = e.dir > 0 ? -.55 : -(Math.PI - .55); o.rotation.y += (yaw - o.rotation.y) * Math.min(1, dt * 8);
    if (u.spin) u.spin.rotation.y += dt * 14; if (u.wings) u.wings.forEach((w, k) => { w.rotation.x = (k ? -1 : 1) * Math.sin(t * (d.type === 'crow' ? 11 : 26)) * .7; });
    if (u.roll) u.roll.rotation.z -= e.dir * dt * 4.5; if (u.key) u.key.rotation.x += dt * 9; if (d.type === 'duck') { u.g.rotation.z = Math.sin(t * 6 + i) * .1; u.g.position.y = Math.abs(Math.sin(t * 6 + i)) * .06; }
    if (d.type === 'dust' || d.type === 'sock') { const q = Math.min(1, (e.y - d.y) * 3); u.g.scale.set(1.15 - q * .2, .8 + q * .25, 1.15 - q * .2); }
  });
  W.bis.forEach((o, i) => { o.visible = !S.taken[i]; o.rotation.y = t * 2 + i * .4; }); W.balls.forEach((o, i) => { o.visible = !S.balls[i]; o.rotation.y = t * 1.5; o.position.y = L.balls[i][1] + Math.sin(t * 2.5) * .1; });
  W.cps.forEach((o, i) => { const on = i <= S.cp, u = o.userData; u.cloth.position.y += ((on ? 1.9 : .7) - u.cloth.position.y) * Math.min(1, dt * 6); u.cloth.material.color.set(on ? 0xffc93c : 0x9aa7a8); });
  if (W.boss) {
    const b = S.boss, o = W.boss, u = o.userData; o.position.set(b.x, b.y, 0); if (u.key) u.key.rotation.z += dt * (b.st === 'dizzy' || b.st === 'sleep' ? 0 : 8); if (b.hp <= 0) { u.die = (u.die ?? 1) - dt * 1.4; o.visible = u.die > 0; o.scale.setScalar(Math.max(.01, u.die)); }
    if (u.wings) u.wings.forEach((w, k) => { w.rotation.x = (k ? -1 : 1) * (b.st === 'dizzy' || b.st === 'sleep' ? .75 : b.st === 'charge' ? -.35 + Math.sin(t * 20) * .1 : Math.sin(t * 13) * .8); });
    const yaw = b.dir > 0 ? -.35 : -(Math.PI - .35); o.rotation.y += (yaw - o.rotation.y) * Math.min(1, dt * 6);
    u.stars.visible = b.st === 'dizzy'; u.stars.rotation.y = t * 4; u.g.position.y = b.st === 'tell' ? Math.abs(Math.sin(t * 30)) * .08 : 0; u.g.rotation.z = b.st === 'dizzy' ? Math.sin(t * 7) * .05 : b.st === 'tell' ? .07 : 0;
    u.wheels.forEach(w => { w.rotation.y -= dt * (b.st === 'charge' ? 22 : b.st === 'tell' ? 30 : 0); }); u.eyes.forEach(e => { e.rotation.x = b.st === 'dizzy' ? t * 7 : 0; e.scale.y = b.st === 'sleep' ? .15 : 1; });
  }
  W.steam.forEach(s => { const k = (s.k + t * .55) % 1; s.m.position.set(s.x + Math.sin(k * 9 + s.k * 40) * .5, s.y + k * s.h, Math.cos(s.k * 50) * .5); s.m.scale.setScalar(.18 + k * .55); s.m.material.opacity = .5 * (1 - k); });
  W.wind.forEach(q => { const k = (q.k + t * Math.abs(q.v) * .12) % 1; q.m.position.set(q.x + (q.v > 0 ? k : 1 - k) * q.w, q.y + Math.sin(k * 7 + q.k * 20) * .15, q.z); q.m.material.opacity = Math.sin(k * Math.PI) * .85; });
  W.flakes?.forEach(q => { const f = (n, m) => ((n % m) + m) % m; q.m.position.set(look.x - 17 + f(q.a + Math.sin(t * .8 + q.b) - look.x, 34), look.y - 8 + f(q.b - t * q.s - look.y, 18), q.z); });
  W.puffs = W.puffs.filter(q => { q.t += dt; const k = q.t / q.life; if (k >= 1) { scene.remove(q.m); q.m.material.dispose(); return false; } q.vy -= 7 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt; q.m.scale.setScalar(q.s * (1 - k * .7)); q.m.material.opacity = 1 - k; return true; });
  camera(dt); sun.target.position.set(look.x, look.y, 0); sun.position.set(look.x - 7, look.y + 17, 13); W.lamp?.position.set(p.x + .5, p.y + 3, 3.5);
  r.render(scene, cam);
}
function tick(dt) {
  if (mode !== 'play') return;
  acc += dt;
  while (acc >= DT) {
    acc -= DT; const ev = step(L, S, { x: (inp.right ? 1 : 0) - (inp.left ? 1 : 0), jump: inp.jump, jumpHit: inp.jumpHit, dashHit: inp.dashHit }); inp.jumpHit = inp.dashHit = false;
    for (const e of ev) EV[e[0]]?.(e);
  }
  hud(); if (S.done && (overT -= dt) <= 0) clear();
}
function frame(ms) { const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; tick(dt); draw(dt, ms / 1000); requestAnimationFrame(frame); }

const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyX: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'dash' };
function press(k, on) { if (k === 'dash') { if (on) inp.dashHit = true; } else { if (on && k === 'jump' && !inp.jump) inp.jumpHit = true; inp[k] = on; } }
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { pause(mode === 'play'); return; } const k = KEY[e.code]; if (k && mode === 'play') { e.preventDefault(); if (!e.repeat) press(k, true); } });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) press(k, false); });
document.querySelectorAll('#pad button').forEach(b => {
  const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(k, true); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => press(k, false));
});
addEventListener('contextmenu', e => { if (e.target.closest('#pad')) e.preventDefault(); });
addEventListener('blur', () => { clearInput(); pause(true); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
$('stages').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); play(+b.dataset.i); } });
$('next').onclick = () => play(lv + 1); $('again').onclick = $('retry').onclick = () => play(lv); $('home').onclick = $('quit').onclick = title; $('resume').onclick = () => pause(false); $('pause').onclick = () => pause(true);
$('snd').onclick = () => { A.start(); const on = A.toggle(); $('snd').textContent = on ? '音 オン' : '音 オフ'; $('snd').setAttribute('aria-pressed', on); $('snd').blur(); };
// ブラウザで遊ぶときの全画面ボタン(未対応の端末と、アプリとして起動したときは出さない)
const full = $('full'), app = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
full.hidden = app || !document.fullscreenEnabled;
full.onclick = () => { full.blur(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => { full.hidden = true; }); };
document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? '全画面をやめる' : '全画面'; });
function size() { const w = $('view').clientWidth, h = $('view').clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (S) camera(1, true); }
addEventListener('resize', size); size();
title(); $('loading').remove(); requestAnimationFrame(frame);
// 自動テスト用
if (location.hostname === 'localhost') window.__pug = { play, get S() { return S; }, get L() { return L; }, get mode() { return mode; }, snap: () => camera(1, true), info: r.info };
