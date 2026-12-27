// すべての3Dモデルとテクスチャをコードで生成する(外部素材なし)。
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
const glow = (color, i = 1) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i });
export function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new T.Mesh(geo, typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o;
}
const ball = new T.SphereGeometry(1, 32, 24);
function blob(g, m, x, y, z, sx, sy = sx, sz = sx) { const o = mesh(ball, m, x, y, z, g); o.scale.set(sx, sy, sz); return o; }
const rbox = (w, h, d, r = .12) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (a, b, h, n = 32) => new T.CylinderGeometry(a, b, h, n);

export function tex(draw, w = 256, h = 256, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const wood = (base, dark) => (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.strokeStyle = dark; g.globalAlpha = .05 + Math.random() * .13; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 7, w / 1.5, y - 7, w, y); g.stroke(); }
  g.globalAlpha = .55; g.fillStyle = dark; for (let i = 0; i < 4; i++) { g.fillRect(0, i * h / 4, w, 2); g.fillRect((i * 97 + 40) % w, i * h / 4, 2, h / 4); } g.globalAlpha = 1;
};

const grass = (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = i % 3 ? b : '#a5d864'; g.globalAlpha = .35; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 6 - 3, y - 9); g.stroke(); } g.globalAlpha = 1; };

/* ---------- 主人公 ---------- */
export function makePug() {
  const root = new T.Group(), g = new T.Group(); root.add(g);
  const fawn = new T.MeshPhysicalMaterial({ color: 0xe2b27a, roughness: .85, sheen: 1, sheenColor: 0xffe6c2, sheenRoughness: .5 });
  const cream = new T.MeshPhysicalMaterial({ color: 0xf2d3a4, roughness: .85, sheen: 1, sheenColor: 0xffffff });
  const dark = mat(0x2c2227, { roughness: .7 }), nose = mat(0x120d10, { roughness: .18 }), teal = mat(0x118a8b, { roughness: .6 });
  const body = new T.Group(); g.add(body);
  blob(body, fawn, -.1, .55, 0, .52, .4, .39); blob(body, cream, .22, .52, 0, .36, .38, .36); blob(body, fawn, -.4, .56, 0, .32, .35, .35);
  const scarf = mesh(new T.TorusGeometry(.35, .095, 12, 40), teal, .27, .7, 0, body); scarf.rotation.set(0, Math.PI / 2, 0); scarf.rotateX(-.45);
  const bib = mesh(new T.ConeGeometry(.2, .32, 3), teal, .55, .5, .1, body); bib.scale.z = .3; bib.rotation.set(Math.PI, Math.PI / 2 - .3, 0);
  // くるんと巻いたしっぽ
  const pts = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 3, r = .19 - i * .0045; pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, i * .006)); }
  const tail = new T.Group(); tail.position.set(-.68, .86, 0); body.add(tail);
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .065, 10), fawn, 0, 0, -.06, tail);
  const legs = [[.26, .2], [.26, -.2], [-.42, .2], [-.42, -.2]].map(([x, z]) => {
    const l = new T.Group(); l.position.set(x, .36, z); g.add(l);
    mesh(new T.CapsuleGeometry(.105, .16, 6, 14), fawn, 0, -.15, 0, l); blob(l, dark, .035, -.29, 0, .125, .075, .11); return l;
  });
  // 頭(+x 向き)
  const head = new T.Group(); head.position.set(.42, .98, 0); g.add(head);
  blob(head, fawn, 0, 0, 0, .43, .41, .46);
  blob(head, dark, .28, -.1, 0, .23, .22, .3);                       // 黒いマズル
  blob(head, dark, .37, -.17, .12, .15, .14, .15); blob(head, dark, .37, -.17, -.12, .15, .14, .15);
  blob(head, nose, .5, -.02, 0, .06, .055, .1);
  const tongue = blob(head, mat(0xf0718a, { roughness: .4 }), .46, -.29, 0, .07, .1, .075);
  const eyes = [];
  for (const s of [1, -1]) {
    const e = new T.Group(); e.position.set(.31, .08, .235 * s); head.add(e); eyes.push(e);
    blob(e, dark, -.03, 0, 0, .125, .14, .14); blob(e, mat(0xffffff, { roughness: .15 }), .02, 0, .01 * s, .105, .115, .115);
    blob(e, mat(0x3b1d10, { roughness: .08 }), .055, 0, .015 * s, .086, .1, .1); blob(e, glow(0xffffff, .9), .125, .04, .045, .025);
    blob(e, glow(0xffffff, .6), .13, -.035, -.02, .013);
    const ear = new T.Group(); ear.position.set(-.04, .33, .3 * s); head.add(ear); ear.name = 'ear';
    const f = blob(ear, dark, .05, -.09, .06 * s, .15, .2, .055); f.rotation.set(-.55 * s, 0, .25);
    const brow = blob(head, dark, .29, .265, .13 * s, .022, .022, .07); brow.rotation.x = .5 * s;
  }
  for (const [y, w] of [[.2, .13], [.27, .17]]) { const k = mesh(new T.TorusGeometry(w, .016, 8, 20, Math.PI), dark, .33 - (y - .2) * 1.4, y - .06, 0, head); k.rotation.set(0, Math.PI / 2, 0); k.scale.y = .55; }
  root.userData = { g, body, head, tail, legs, eyes, tongue, ears: head.children.filter(o => o.name === 'ear') };
  return root;
}
export function animatePug(pug, p, t, dt, done) {
  const u = pug.userData, sp = Math.abs(p.vx), run = p.ground >= 0 && sp > .5;
  u.ph = (u.ph || 0) + sp * dt * 2.6;
  u.legs.forEach((l, i) => {
    const goal = run ? Math.sin(u.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * .85 : p.ground < 0 ? (i < 2 ? 1 : -1) * .9 : 0;
    l.rotation.z += (goal - l.rotation.z) * Math.min(1, dt * 22);
  });
  const lean = p.dash > 0 ? -.12 : p.ground < 0 ? T.MathUtils.clamp(p.vy * .025, -.35, .35) : 0;
  u.g.rotation.z += (lean - u.g.rotation.z) * Math.min(1, dt * 12);
  u.g.position.y = run ? Math.abs(Math.sin(u.ph)) * .08 : 0;
  u.head.rotation.z = Math.sin(t * 2.2) * .03 + (run ? Math.sin(u.ph * 2) * .05 : 0);
  u.body.scale.y = 1 + Math.sin(t * 3.2) * .018;
  u.tail.rotation.y = Math.sin(t * 11) * .4;
  const flap = p.ground < 0 ? -p.vy * .035 : run ? Math.abs(Math.sin(u.ph)) * .3 : 0;
  u.ears.forEach((e, i) => { e.rotation.x = (i ? 1 : -1) * Math.max(-.2, flap); });
  const blink = done || t % 3.4 > 3.25; u.eyes.forEach(e => { e.scale.y += ((blink ? .12 : 1) - e.scale.y) * .5; });
  const sq = u.sq || 0; u.sq = sq * Math.exp(-dt * 11);
  const dx = p.dash > 0 ? .28 : 0; u.g.scale.set(1 + sq * .35 + dx, 1 - sq * .4 - dx * .5, 1 + sq * .35);
  const yaw = p.face > 0 ? -.5 : -(Math.PI - .5); pug.rotation.y += (yaw - pug.rotation.y) * Math.min(1, dt * 14);
}

/* ---------- 敵 ---------- */
export function makeEnemy(type) {
  const r = new T.Group(), g = new T.Group(); r.add(g);
  if (type === 'bot') {
    mesh(cyl(.78, .82, .34, 40), mat(0xeef1f0, { roughness: .25 }), 0, .27, 0, g); mesh(cyl(.6, .74, .12, 40), mat(0x394a59, { roughness: .3 }), 0, .49, 0, g);
    mesh(cyl(.2, .2, .08), glow(0xff5a4d, .8), 0, .57, 0, g);
    for (const z of [.2, -.2]) { const e = blob(g, glow(0xff5a4d, 1.3), .77, .3, z, .05, .08, .1); e.rotation.x = z > 0 ? -.5 : .5; }
    const br = r.userData.spin = new T.Group(); br.position.set(.6, .06, .5); g.add(br);
    for (let i = 0; i < 3; i++) { const a = mesh(rbox(.42, .03, .05, .01), 0xffc93c, 0, 0, 0, br); a.rotation.y = i * 2.1; a.translateX(.2); }
  } else if (type === 'dust') {
    const m = mat(0x9c93ab, { roughness: 1 }), m2 = mat(0xb7afc4, { roughness: 1 });
    blob(g, m, 0, .5, 0, .42);
    for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, a = i * 2.4, q = Math.sqrt(1 - y * y); const c = mesh(new T.ConeGeometry(.09, .3, 6), i % 3 ? m : m2, Math.cos(a) * q * .46, .5 + y * .46, Math.sin(a) * q * .46, g); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a) * q, y, Math.sin(a) * q)); }
    for (const z of [.17, -.17]) { blob(g, mat(0xffffff, { roughness: .2 }), .44, .58, z, .12, .15, .13); blob(g, mat(0x1b1622, { roughness: .2 }), .54, .56, z, .06, .08, .07); }
  } else if (type === 'duck') {
    const y = mat(0xffd23f, { roughness: .3 }), o = mat(0xff7f2a, { roughness: .35 });
    blob(g, y, 0, .42, 0, .6, .42, .48); const tl = mesh(new T.ConeGeometry(.2, .45, 16), y, -.58, .62, 0, g); tl.rotation.z = .9; blob(g, y, .26, .95, 0, .34);
    const bk = blob(g, o, .62, .9, 0, .18, .07, .16); bk.rotation.z = .1; for (const z of [1, -1]) { blob(g, mat(0x1b1622, { roughness: .1 }), .5, 1.05, .17 * z, .06, .075, .05); blob(g, y, -.08, .5, .44 * z, .32, .2, .1); }
  } else if (type === 'sock') {
    const a = mat(0xf2879b, { roughness: 1 }), b = mat(0xfff3df, { roughness: 1 }), k = mat(0x1b1622, { roughness: .2 });
    mesh(cyl(.34, .32, .8, 28), a, -.05, .8, 0, g); for (const y of [.62, .92]) mesh(cyl(.35, .35, .13, 28), b, -.05, y, 0, g); mesh(cyl(.4, .4, .2, 28), b, -.05, 1.24, 0, g); blob(g, a, .16, .3, 0, .52, .3, .34); blob(g, b, .5, .28, 0, .22, .24, .28); blob(g, b, -.22, .26, 0, .24, .24, .28);
    for (const z of [.14, -.14]) { blob(g, mat(0xffffff, { roughness: .2 }), .26, .82, z, .1, .13, .12); blob(g, k, .34, .81, z, .05, .07, .06); }
  } else if (type === 'snowball') {
    const roll = r.userData.roll = new T.Group(); roll.position.y = .62; g.add(roll); const w = mat(0xf6fbff, { roughness: .9 }); blob(roll, w, 0, 0, 0, .6);
    for (let i = 0; i < 16; i++) { const y = 1 - 2 * (i + .5) / 16, q = Math.sqrt(1 - y * y); blob(roll, i % 5 ? w : mat(0x8a5a3c), Math.cos(i * 2.4) * q * .54, y * .54, Math.sin(i * 2.4) * q * .54, i % 5 ? .18 : .09); }
    for (const z of [.2, -.2]) { blob(g, mat(0x1b1622, { roughness: .1 }), .6, .74, z, .07, .1, .08); const b = mesh(rbox(.06, .05, .24, .02), 0x3b5f8f, .62, .92, z, g); b.rotation.x = z > 0 ? .5 : -.5; }
  } else if (type === 'crow') {
    const k = mat(0x3a3550, { roughness: .5 }), o = mat(0xffb03a, { roughness: .4 }); blob(g, k, 0, .4, 0, .5, .32, .32); blob(g, k, .42, .62, 0, .27); const bk = mesh(new T.ConeGeometry(.12, .42, 14), o, .8, .58, 0, g); bk.rotation.z = -Math.PI / 2; const tl = mesh(rbox(.5, .07, .4, .03), k, -.62, .42, 0, g); tl.rotation.z = -.2;
    for (const z of [.14, -.14]) { blob(g, mat(0xffffff, { roughness: .2 }), .56, .72, z, .09); blob(g, mat(0x14141c), .63, .72, z, .045); }
    r.userData.wings = [1, -1].map(s => { const w = new T.Group(); w.position.set(-.02, .52, .2 * s); g.add(w); blob(w, k, -.05, 0, .45 * s, .3, .05, .5); blob(w, mat(0x5a5278), -.18, 0, .62 * s, .24, .04, .4); return w; });
  } else if (type === 'burr') {
    const roll = r.userData.roll = new T.Group(); roll.position.y = .5; g.add(roll); blob(roll, mat(0x7a5a24, { roughness: 1 }), 0, 0, 0, .36);
    const a = mat(0x9fae3a, { roughness: .9 }), b = mat(0xc79a3f, { roughness: .9 }), spike = new T.ConeGeometry(.05, .36, 5), up = new T.Vector3(0, 1, 0);
    for (let i = 0; i < 70; i++) { const y = 1 - 2 * (i + .5) / 70, q = Math.sqrt(1 - y * y), n = new T.Vector3(Math.cos(i * 2.4) * q, y, Math.sin(i * 2.4) * q); mesh(spike, i % 3 ? a : b, n.x * .4, n.y * .4, n.z * .4, roll).quaternion.setFromUnitVectors(up, n); }
    for (const z of [.17, -.17]) { blob(g, mat(0xffffff, { roughness: .2 }), .5, .58, z, .1, .13, .11); blob(g, mat(0x1b1622), .58, .56, z, .05, .07, .06); const w = mesh(rbox(.06, .05, .22, .02), 0x3a2a12, .56, .73, z, g); w.rotation.x = z > 0 ? .5 : -.5; }
  } else if (type === 'mouse') {
    const c = mat(0x7fb7e8, { roughness: .28 }), k = mat(0xf0c96a, { metalness: .7, roughness: .25 });
    blob(g, c, 0, .32, 0, .66, .34, .36); blob(g, mat(0xf2879b, { roughness: .2 }), .66, .3, 0, .08); for (const z of [1, -1]) { const e = mesh(cyl(.2, .2, .06, 24), 0xf2879b, .2, .66, .24 * z, g); e.rotation.z = 1.2; blob(g, mat(0x1b1622, { roughness: .1 }), .5, .42, .15 * z, .05, .07, .05); for (const x of [.3, -.3]) mesh(cyl(.13, .13, .08, 20), 0x394a59, x, .12, .3 * z, g).rotation.x = Math.PI / 2; }
    const key = r.userData.key = new T.Group(); key.position.set(-.72, .4, 0); g.add(key); mesh(cyl(.04, .04, .3, 10), k, 0, 0, 0, key).rotation.z = Math.PI / 2; for (const z of [.14, -.14]) mesh(new T.TorusGeometry(.11, .04, 8, 20), k, -.18, 0, z, key).rotation.y = Math.PI / 2;
  } else {
    blob(g, mat(0xc9b8e8), 0, .45, 0, .36, .26, .26); blob(g, mat(0x5e4b8b), .3, .5, 0, .2);
    for (const z of [.1, -.1]) { blob(g, glow(0xffe27a, 1), .44, .55, z, .07); const a = mesh(cyl(.015, .015, .4, 6), 0x5e4b8b, .36, .8, z * 1.6, g); a.rotation.z = -.5; }
    r.userData.wings = [1, -1].map(s => { const w = new T.Group(); w.position.set(-.02, .58, .1 * s); g.add(w); blob(w, mat(0xe9dcff, { emissive: 0x8d74c9, emissiveIntensity: .35 }), -.05, 0, .42 * s, .34, .03, .42); blob(w, glow(0xffb3d1, .4), -.05, .02, .5 * s, .12, .03, .14); return w; });
  }
  r.userData.g = g; return r;
}
function makeRobot() {
  const r = new T.Group(), g = new T.Group(); r.add(g); const u = r.userData; u.g = g; u.wheels = [];
  const a = mat(0x2f8fd1, { roughness: .25 }), y = mat(0xffc93c, { roughness: .25 }), w = mat(0xfff3df, { roughness: .3 }), k = mat(0xe0b04a, { metalness: .8, roughness: .2 }), d = mat(0x2a2f3a);
  for (const z of [.5, -.5]) { mesh(rbox(1, .3, .75, .12), y, .1, .15, z, g); mesh(cyl(.16, .16, .4), d, 0, .42, z, g); }
  mesh(rbox(1.7, 1.05, 1.9, .22), a, 0, 1.05, 0, g); const f = mesh(rbox(.1, .6, 1.2, .05), w, .85, 1.02, 0, g); for (const [z, c] of [[-.35, 0xe8483f], [0, 0xffc93c], [.35, 0x3f8f5f]]) blob(f, mat(c, { roughness: .2 }), .06, 0, z, .08, .13, .13);
  mesh(rbox(1.4, .85, 1.6, .25), y, .05, 1.95, 0, g); mesh(rbox(.1, .14, .8, .04), d, .75, 1.68, 0, g); mesh(cyl(.04, .04, .4, 10), d, .05, 2.5, 0, g); blob(g, glow(0xff5a4d, 1), .05, 2.75, 0, .14);
  u.eyes = [.36, -.36].map(z => { const e = new T.Group(); e.position.set(.74, 2.05, z); g.add(e); blob(e, w, 0, 0, 0, .1, .22, .22); blob(e, d, .08, 0, 0, .06, .11, .11); return e; });
  for (const z of [1, -1]) { const s = mesh(new T.CapsuleGeometry(.14, .55, 6, 14), d, .15, 1.05, 1.12 * z, g); s.rotation.z = .5; blob(g, y, .4, .72, 1.12 * z, .24); }
  u.key = new T.Group(); u.key.position.set(0, 1.15, 0); const arm = new T.Group(); arm.position.set(-.85, 1.15, 0); arm.rotation.y = -Math.PI / 2; g.add(arm); arm.add(u.key); u.key.position.set(0, 0, 0);
  mesh(cyl(.09, .09, .7, 14), k, 0, 0, .3, u.key).rotation.x = Math.PI / 2; for (const x of [.33, -.33]) mesh(new T.TorusGeometry(.27, .09, 10, 28), k, x, 0, .7, u.key);
  u.stars = new T.Group(); u.stars.position.y = 3.2; r.add(u.stars); for (let i = 0; i < 5; i++) { const q = i * Math.PI * .4; mesh(new T.OctahedronGeometry(.2), glow(0xffd84a, 1), Math.cos(q) * 1.1, 0, Math.sin(q) * 1.1, u.stars); }
  return r;
}
function makeCrowBoss() {
  const r = new T.Group(), g = new T.Group(); r.add(g); const u = r.userData; u.g = g; u.wheels = [];
  const k = mat(0x342e4d, { roughness: .45 }), k2 = mat(0x574d7c, { roughness: .5 }), o = mat(0xffa62e, { roughness: .3 }), red = mat(0xd9413b, { roughness: .6 }), gold = mat(0xf2c14e, { metalness: .6, roughness: .25 });
  blob(g, k, 0, .85, 0, 1.15, .78, .85); blob(g, k2, .35, .72, 0, .85, .58, .74); blob(g, k, .95, 1.35, 0, .62, .58, .6);
  const b = mesh(new T.ConeGeometry(.3, .95, 20), o, 1.85, 1.25, 0, g); b.rotation.z = -Math.PI / 2 - .12; for (const z of [-.35, 0, .35]) { const t = mesh(rbox(1.1, .12, .4, .05), z ? k : k2, -1.35, .95, z, g); t.rotation.y = z * .7; t.rotation.z = -.18; }
  mesh(cyl(.4, .5, .36), red, .85, 1.98, 0, g); mesh(cyl(.52, .52, .1), gold, .85, 1.82, 0, g); mesh(cyl(.56, .56, .06), k, 1.0, 1.78, 0, g); blob(g, gold, 1.28, 2, 0, .06, .13, .13);
  const sc = mesh(new T.TorusGeometry(.52, .14, 12, 32), red, .62, .98, 0, g); sc.rotation.y = Math.PI / 2 - .3;
  u.eyes = [.3, -.3].map(z => { const e = new T.Group(); e.position.set(1.36, 1.48, z); g.add(e); blob(e, mat(0xffffff, { roughness: .15 }), 0, 0, 0, .18, .23, .21); blob(e, mat(0x14141c, { roughness: .1 }), .13, 0, 0, .08, .1, .1); const q = mesh(rbox(.1, .08, .42, .03), k, .12, .21, 0, e); q.rotation.x = z > 0 ? .45 : -.45; return e; });
  u.wings = [1, -1].map(s => { const w = new T.Group(); w.position.set(-.1, 1.15, .6 * s); g.add(w); blob(w, k, 0, 0, .75 * s, .75, .12, .95); for (let i = 0; i < 4; i++) blob(w, i % 2 ? k : k2, -.55 + i * .3, -.02, (1.5 + (i % 3) * .1) * s, .2, .07, .6); return w; });
  for (const z of [.35, -.35]) { mesh(cyl(.06, .06, .4, 8), o, .1, .15, z, g); mesh(rbox(.42, .08, .3, .03), o, .2, .04, z, g); }
  u.stars = new T.Group(); u.stars.position.y = 2.7; r.add(u.stars); for (let i = 0; i < 5; i++) { const q = i * Math.PI * .4; mesh(new T.OctahedronGeometry(.2), glow(0xffd84a, 1), Math.cos(q) * 1.1, 0, Math.sin(q) * 1.1, u.stars); }
  return r;
}
export function makeBoss(kind) {
  if (kind === 'crow') return makeCrowBoss();
  if (kind === 'robot') return makeRobot();
  const r = new T.Group(), g = new T.Group(); r.add(g); const u = r.userData; u.g = g;
  const red = mat(0xc4364a, { roughness: .22, metalness: .15 }), dk = mat(0x2a2f3a, { roughness: .4 }), ch = mat(0xdfe5ea, { roughness: .15, metalness: .6 });
  mesh(rbox(3.2, 1.05, 2.6, .5), red, 0, .85, 0, g); mesh(rbox(3.36, .28, 2.76, .13), ch, 0, .5, 0, g); mesh(rbox(1.7, .5, 1.6, .24), dk, -.3, 1.4, 0, g);
  u.wheels = []; for (const x of [-.95, .95]) for (const z of [1.25, -1.25]) { const w = mesh(cyl(.4, .4, .3), dk, x, .4, z, g); w.rotation.x = Math.PI / 2; mesh(cyl(.18, .18, .33), ch, 0, 0, 0, w); u.wheels.push(w); }
  const mouth = mesh(rbox(.5, .42, 2.9, .16), dk, 1.65, .32, 0, g); for (let i = 0; i < 9; i++) mesh(new T.ConeGeometry(.09, .24, 8), 0xffffff, .22, -.1, -1.2 + i * .3, mouth).rotation.z = Math.PI;
  u.eyes = [.55, -.55].map(z => { const e = new T.Group(); e.position.set(1.42, 1.1, z); g.add(e); blob(e, mat(0xffffff, { roughness: .15 }), 0, 0, 0, .3, .34, .34); blob(e, mat(0x14141c, { roughness: .1 }), .2, 0, 0, .14, .17, .17); const b = mesh(rbox(.16, .13, .6, .05), dk, .22, .33, 0, e); b.rotation.x = z > 0 ? .45 : -.45; return e; });
  const pts = [[-1.4, 1.1], [-2.2, 1.9], [-1.5, 2.9], [-.4, 2.7]].map(([x, y]) => new T.Vector3(x, y, 0)); u.hose = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .17, 12), dk, 0, 0, 0, g);
  u.stars = new T.Group(); u.stars.position.y = 2.5; r.add(u.stars); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; mesh(new T.OctahedronGeometry(.2), glow(0xffd84a, 1), Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2, u.stars); }
  return r;
}

/* ---------- アイテム・仕掛け ---------- */
const boneGeo = (() => { const s = new T.Shape(); s.moveTo(-.2, .08); s.absarc(-.26, .12, .11, 0, Math.PI * 1.4); s.absarc(-.26, -.12, .11, Math.PI * .6, Math.PI * 2); s.lineTo(.2, -.08); s.absarc(.26, -.12, .11, Math.PI, Math.PI * 2.4); s.absarc(.26, .12, .11, -Math.PI * .4, Math.PI); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .1, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 12 }); g.center(); return g; })();
const boneMat = mat(0xffc65a, { roughness: .45, emissive: 0xb35c00, emissiveIntensity: .35 });
export const makeBiscuit = () => { const m = new T.Mesh(boneGeo, boneMat); m.castShadow = true; m.rotation.z = .5; return m; };
export function makeBall() {
  const g = new T.Group(); blob(g, mat(0xcdf03a, { roughness: .9, emissive: 0x7fae00, emissiveIntensity: .5 }), 0, 0, 0, .42);
  for (const s of [1, -1]) { const t = mesh(new T.TorusGeometry(.34, .025, 8, 40), 0xffffff, .24 * s, 0, 0, g); t.rotation.y = Math.PI / 2; t.scale.setScalar(1.03); }
  const h = mesh(new T.TorusGeometry(.66, .025, 8, 48), glow(0xfff3a0, 1), 0, 0, 0, g); h.castShadow = false; return g;
}
export function makeBowl() {
  const g = new T.Group(); mesh(cyl(.5, .66, .34), mat(0xf26b4e, { roughness: .3 }), 0, .17, 0, g);
  const w = mesh(cyl(.43, .43, .04), mat(0x8a6a52, { roughness: .4 }), 0, .34, 0, g); g.userData.food = w;
  const f = g.userData.flag = new T.Group(); f.position.set(0, 0, -.8); g.add(f); mesh(cyl(.04, .04, 2.2, 10), 0xffffff, 0, 1.1, 0, f);
  g.userData.cloth = mesh(rbox(.8, .5, .05, .02), mat(0x9aa7a8), .42, .7, 0, f); return g;
}
export function makeBed() {
  const g = new T.Group(); const c = mat(0xf4f0ff, { roughness: 1 }), p = mat(0xf2879b, { roughness: 1 });
  mesh(cyl(1.5, 1.6, .22, 48), p, 0, .11, 0, g).receiveShadow = true; const t = mesh(new T.TorusGeometry(1.5, .32, 18, 56), c, 0, .3, 0, g); t.rotation.x = Math.PI / 2;
  const s = new T.Group(); s.position.set(1.4, 0, -1.7); g.add(s); mesh(cyl(.06, .06, 3), 0x8a5a3c, 0, 1.5, 0, s); mesh(boneGeo, glow(0xffd45e, .8), 0, 3.1, 0, s).scale.setScalar(3); return g;
}
export function makeTacks(w) { const g = new T.Group(); for (let i = 0; i < Math.round(w / .4); i++) for (const z of [-.9, 0, .9]) { const c = [0xe8483f, 0xffffff, 0x2f7fd1][(i + z * 10 | 0) % 3 & 1 ? 0 : 2]; mesh(cyl(.17, .19, .1, 16), mat(c, { roughness: .3 }), .2 + i * .4, .05, z, g); mesh(new T.ConeGeometry(.06, .5, 10), mat(0xe8eef2, { metalness: .8, roughness: .2 }), .2 + i * .4, .34, z, g); } return g; }

/* ---------- 足場 ---------- */
const D = 4.2;
const inks = [0xd9483b, 0x1f7a8c, 0xf2a93b, 0x5b4b9a, 0x3f8f5f];
export function makeSolid(s, theme, i) {
  const g = new T.Group(), { w, h, kind } = s, cx = w / 2;
  if (kind === 'floor') {
    const [a, b, side] = { living: ['#c98a52', '#6b3d1c', 0xa8653a], kitchen: ['#f3ede2', '#b9ab98', 0x2f7f86], attic: ['#7d5b52', '#38252c', 0x4d3440], bath: ['#f7fbff', '#a9cbe0', 0x5fa8d3], closet: ['#d9a878', '#8a5636', 0x9a6a8f], snow: ['#fbfdff', '#c9dcf2', 0x7f93b5], roof: ['#5a6fa0', '#34426e', 0x8a4f3c], garden: ['#78b84a', '#4a8a2c', 0x9a6238], toy: ['#ffe9c7', '#e7a96c', 0x6f63c9] }[theme];
    const top = mat(0xffffff, { map: tex(theme === 'garden' ? grass(a, b) : wood(a, b), 512, 512, w / 8, .6), roughness: s.slip ? .08 : theme === 'kitchen' || theme === 'bath' ? .3 : .6 });
    const door = theme === 'bath' ? 0x7fc0e6 : theme === 'closet' ? 0xe6a5bd : 0x3b9299;
    mesh(rbox(w, .4, D, .1), top, cx, -.2, 0, g);
    if (s.slip) { mesh(rbox(w - .1, .05, D - .1, .02), mat(0x8fd8ff, { transparent: true, opacity: .55, roughness: .02 }), cx, .015, 0, g).castShadow = false; const f = mat(0xffffff, { roughness: .2 }); for (let k = 0; k < w * 2; k++) { const q = .1 + (k * 7 % 5) * .035; blob(g, f, (k * .5 + .25), .03, (k % 2 ? 1 : -1) * (1.55 + (k * 3 % 4) * .12), q); } }
    if (theme === 'garden') { mesh(rbox(w - .3, h - .3, D - .4, .1), side, cx, -h / 2 - .2, 0, g); for (let k = 0; k < w / 1.5; k++) { const x = .6 + k * 1.5; for (let j = 0; j < 3; j++) { const t = mesh(new T.ConeGeometry(.05, .4 + j * .08, 5), 0x4f9a33, x + j * .1, .15, 1.75 + (k % 2) * .15, g); t.rotation.z = (1 - j) * .25; } if (k % 3 === 1) { mesh(cyl(.02, .02, .5, 6), 0x3f8f3f, x + .6, .22, -1.7, g); for (let j = 0; j < 5; j++) blob(g, mat([0xffffff, 0xff8fb0, 0xffd84a][k % 3]), x + .6 + Math.cos(j * 1.257) * .13, .5 + Math.sin(j * 1.257) * .13, -1.7, .08, .08, .04); blob(g, mat(0xffc93c), x + .6, .5, -1.66, .07); } mesh(rbox(.9, .3, .06, .02), 0x7d4c28, x, -1.2 - (k % 3) * 1.4, D / 2 - .2, g); } }
    else if (theme === 'snow') {                           // 石垣に積もった雪
      mesh(rbox(w - .3, h - .3, D - .5, .1), side, cx, -h / 2 - .2, 0, g); const sn = mat(0xffffff, { roughness: .95 }); for (let x = .5; x < w - .3; x += .95) blob(g, sn, x, -.32, D / 2 - .12, .62, .26 + (x * 7 % 3) * .09, .22);
      for (let k = 0; k * 1.7 < w - 1.5; k++) for (let y = 0; y < 3; y++) mesh(rbox(1.5, 1.05, .3, .14), (k + y) % 3 ? 0x93a7c8 : 0xa9bbd8, 1 + k * 1.7 + (y % 2) * .35, -1.35 - y * 1.25, D / 2 - .32, g);
    } else if (theme === 'roof') {                         // かわら屋根としっくいの壁
      const n = Math.round(w / .72), t1 = mat(0x42558a, { roughness: .35 }), t2 = mat(0x4d63a0, { roughness: .35 }), c = cyl(.36, .36, .5, 18).rotateX(Math.PI / 2);
      for (let k = 0; k < n; k++) mesh(c, k % 2 ? t1 : t2, (k + .5) * w / n, -.3, D / 2 - .1, g); mesh(rbox(w - 1, h - .6, D - 1.2, .05), 0xffe9cf, cx, -h / 2 - .4, 0, g);
      for (let x = 1.6; x < w - 1.4; x += 3.4) { mesh(rbox(1.7, 1.9, .1, .04), 0x7a4630, x, -2.4, D / 2 - .58, g); mesh(rbox(1.5, 1.7, .1, .02), glow(0xffd27a, .7), x, -2.4, D / 2 - .54, g); for (const q of [-.38, 0, .38]) mesh(rbox(.06, 1.7, .1, .01), 0x7a4630, x + q, -2.4, D / 2 - .5, g); }
    }
    else if (theme === 'toy') { for (let k = 0, q = 2.2; k * q < w - .3; k++) for (let y = 0; y * 2 < h - .6; y++) mesh(rbox(Math.min(q, w - k * q) - .1, 1.9, D - .5, .12), inks[(k + y * 2) % 5], k * q + Math.min(q, w - k * q) / 2, -1.4 - y * 2, 0, g); }
    else if (theme === 'kitchen' || theme === 'bath' || theme === 'closet') { mesh(new T.BoxGeometry(w - .3, h - .4, D - .5), side, cx, -h / 2 - .2, 0, g); const n = Math.max(1, Math.round(w / 3.2)); for (let k = 0; k < n; k++) { const q = (w - .5) / n, x = .25 + q * (k + .5); mesh(rbox(q - .2, 1.5, .12), door, x, -1.4, D / 2 - .23, g); mesh(rbox(.7, .1, .14, .04), mat(0xf0c96a, { metalness: .6, roughness: .3 }), x, -1.1, D / 2 - .08, g); mesh(rbox(q - .2, h - 3, .12), door, x, -h / 2 - 1.1, D / 2 - .23, g); } }
    else { mesh(rbox(w - .3, .7, D - .4, .08), side, cx, -.72, 0, g); for (let x = .6; x < w; x += Math.max(3, (w - 1.2) / Math.max(1, Math.round(w / 8)))) for (const z of [1.5, -1.5]) mesh(cyl(.28, .2, h - 1, 14), side, x, -h / 2 - .5, z, g); }
  } else if (kind === 'book') {
    const n = Math.max(1, Math.round(h / .62)), q = h / n;
    for (let k = 0; k < n; k++) { const b = new T.Group(); b.position.set(cx + (k ? Math.sin(k * 5 + i) * .1 : 0), -q * (k + .5), 0); g.add(b); const c = mat(inks[(k * 2 + i) % 5], { roughness: .55 }); mesh(rbox(w, .09, D * .8, .03), c, 0, q / 2 - .045, 0, b); mesh(rbox(w, .09, D * .8, .03), c, 0, -q / 2 + .045, 0, b); mesh(new T.BoxGeometry(w - .2, q - .16, D * .8 - .2), 0xfff6e0, 0, 0, 0, b); mesh(rbox(w, q, .1, .03), c, 0, 0, D * .4 - .05, b); mesh(rbox(w * .5, q * .3, .03, .01), 0xffe2a0, 0, 0, D * .4 + .01, b); }
  } else if (kind === 'block') {
    const c = inks[i % 5]; mesh(rbox(w, h, 2.4, .16), mat(0xf0cf9a), cx, -h / 2, 0, g); const f = mesh(rbox(w - .4, h - .4, .1, .05), c, cx, -h / 2, 1.2, g);
    const shapes = [new T.TorusGeometry(.32, .1, 12, 32), cyl(.42, .42, .1, 3).rotateX(Math.PI / 2), cyl(.42, .42, .1, 32).rotateX(Math.PI / 2)]; mesh(shapes[i % 3], 0xfff3d6, 0, 0, .08, f);
  } else if (kind === 'cushion') {
    const m = mat(0xf2879b, { roughness: 1 }), c = new T.Group(); c.position.set(cx, -h, 0); g.add(c); g.userData.cush = c;
    const b = blob(c, m, 0, h * .5, 0, w * .53, h * .52, 1.7); b.material = m; mesh(new T.TorusGeometry(1, .035, 8, 60), 0xfff1dc, 0, h * .5, 0, c).rotation.x = Math.PI / 2; c.children[1].scale.set(w * .525, 1.69, 1); blob(c, mat(0xffc93c), 0, h * 1.0, 0, .16, .07, .16);
  } else if (kind === 'bubble') {
    const c = new T.Group(); c.position.set(cx, -1.7, 0); g.add(c); g.userData.cush = c;
    const m = new T.MeshPhysicalMaterial({ color: 0x4fb4f0, transparent: true, opacity: .62, roughness: .02, iridescence: 1, iridescenceIOR: 1.6, depthWrite: false }); const b = blob(c, m, 0, .85, 0, 1.05, .9, 1.05); b.castShadow = false;
    const rim = mesh(new T.TorusGeometry(1.02, .05, 8, 48), mat(0xff9fd0, { emissive: 0xff7fc0, emissiveIntensity: .4 }), 0, .85, 0, c); rim.scale.y = .88; rim.castShadow = false;
    blob(c, new T.MeshBasicMaterial({ color: 0xffffff }), -.4, 1.35, .75, .13, .2, .06).rotation.z = -.6; blob(c, new T.MeshBasicMaterial({ color: 0xffffff }), .45, .4, .85, .06);
  } else if (kind === 'leaf') {
    const m = mat(0x6fbf3f, { roughness: .5 }); blob(g, m, cx, -.12, 0, w * .56, .13, 1.35); mesh(rbox(w * 1.05, .05, .09, .02), 0xc9e88a, cx, .01, 0, g); for (let k = 0; k < 4; k++) for (const z of [1, -1]) { const v = mesh(rbox(.75, .04, .06, .02), 0xc9e88a, w * (.2 + k * .19), .005, z * .35, g); v.rotation.y = -z * .8; }
    const st = mesh(cyl(.06, .08, 1.1, 8), 0x4f9a33, -.25, -.3, 0, g); st.rotation.z = -.9;
  } else if (kind === 'hanger') {
    // 足場は水平のまま、つり棒だけを支点(R=7上)に向けて傾ける
    const c = mat([0xe8604c, 0x3aa6d8, 0xffc93c][i % 3], { roughness: 1 }), a = g.userData.arm = new T.Group(); a.position.set(cx, 1.1, 0); g.add(a); const m = mat(0x8a5a3c);
    mesh(rbox(w, h, 2.4, .15), c, cx, -h / 2, 0, g); mesh(rbox(w - .5, .9, .22, .1), c, cx, -.7, 0, g); mesh(cyl(.035, .035, 5.6, 8), mat(0xdfe5ea, { metalness: .7, roughness: .2 }), 0, 2.95, -.9, a);
    for (const s of [1, -1]) { const q = mesh(cyl(.07, .07, 1.8, 10), m, cx + .75 * s, .62, -.9, g); q.rotation.z = 1.05 * s; } const hk = mesh(new T.TorusGeometry(.22, .05, 8, 20, 4.4), mat(0xdfe5ea, { metalness: .7, roughness: .2 }), 0, 5.9, -.9, a); hk.rotation.z = -.6;
  } else if (kind === 'lantern') {
    const l = g.userData.lamp = new T.MeshStandardMaterial({ color: 0xff7a3c, emissive: 0xff6a20, emissiveIntensity: 1, transparent: true, roughness: .7 }), d = mat(0x3a2530);
    for (const x of [w * .27, w * .73]) { blob(g, l, x, -.85, 0, .66, .6, .66).castShadow = false; for (const y of [-.36, -1.36]) mesh(cyl(.32, .32, .12, 24), d, x, y, 0, g); for (const y of [-.62, -.85, -1.08]) mesh(new T.TorusGeometry(y === -.85 ? .665 : .61, .018, 6, 36), 0xffd9a8, x, y, 0, g).rotation.x = Math.PI / 2; }
    g.userData.top = mesh(rbox(w, .22, 2.2, .1), 0xffc93c, cx, -.11, 0, g); mesh(rbox(w, .08, .1, .03), d, cx, -.26, 0, g);
  } else if (kind === 'belt') {
    const map = g.userData.belt = tex((c, W, H) => { c.fillStyle = '#39424e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffc93c'; c.lineWidth = 26; c.beginPath(); const q = s.belt > 0 ? 1 : -1; c.moveTo(W / 2 - 40 * q, 30); c.lineTo(W / 2 + 40 * q, H / 2); c.lineTo(W / 2 - 40 * q, H - 30); c.stroke(); }, 256, 256, w / 1.2, 1);
    mesh(rbox(w, h, 2.8, .28), 0x39424e, cx, -h / 2, 0, g); const p = mesh(new T.PlaneGeometry(w - .3, 2.2), mat(0xffffff, { map, roughness: .6 }), cx, .012, 0, g); p.rotation.x = -Math.PI / 2;
    for (const z of [1.45, -1.45]) { mesh(rbox(w + .1, .34, .12, .05), 0xe8604c, cx, -.32, z, g); for (let x = .35; x < w; x += 1) mesh(cyl(.13, .13, .1, 16), 0xfff3df, x, -.32, z * 1.05, g).rotation.x = Math.PI / 2; }
    for (const x of [.6, w - .6]) mesh(cyl(.14, .14, 14, 12), 0xffc93c, x, -7.4, 0, g);
  } else if (kind === 'box') {
    mesh(rbox(w, h, 1.9, .04), mat(0xc79a63, { roughness: 1 }), cx, -h / 2, 0, g); mesh(rbox(.34, h + .03, 1.94, .01), mat(0xead2a4, { roughness: .4 }), cx, -h / 2, 0, g);
    const a = mesh(new T.ConeGeometry(.2, .3, 3), 0x7a5128, .38, -h * .7, .96, g); a.scale.z = .15;
  } else if (kind === 'gate') {
    for (let k = 0; k < 5; k++) mesh(rbox(.2, h, .2, .08), mat(0xe9edf2, { roughness: .3 }), cx, -h / 2, -1.7 + k * .85, g); for (const y of [-h + .4, -h + 3, -h + 6]) mesh(rbox(.3, .25, 3.9, .08), 0xe9edf2, cx, y, 0, g); mesh(rbox(.6, .9, .6, .12), mat(0xffc93c, { metalness: .5, roughness: .3 }), cx, -h + 1.8, 1.8, g);
  } else if (kind === 'tray') {
    mesh(rbox(w, h, 2.4, .12), mat(0x25a18e, { roughness: .35 }), cx, -h / 2, 0, g); mesh(rbox(w - .3, .04, 2.1, .02), 0xbdf0dd, cx, 0, 0, g);
    for (const x of [.2, w - .2]) mesh(cyl(.03, .03, 14, 8), 0xf6e7bd, x, 7, -1, g);
  } else {
    mesh(rbox(w, h, 2.6, .08), mat(theme === 'kitchen' ? 0xf0c96a : 0xd9a066, { roughness: .5 }), cx, -h / 2, 0, g);
    for (const x of [.5, w - .5]) { mesh(rbox(.16, .16, 7, .04), 0x5b3a2a, x, -h - .06, -4.6, g); }
  }
  return g;
}

/* ---------- 背景の部屋 ---------- */
export function makeRoom(theme, len) {
  const g = new T.Group(), Z = -8.5, P = { living: [0xf4b56a, 0xe9a052], kitchen: [0xbfe3dc, 0xffffff], attic: [0x3b2f5c, 0x2a2147], closet: [0xd9c6ee, 0xcdb6e6], snow: [0xc4dcf2, 0xffffff], roof: [0xf08a5c, 0xffffff], bath: [0xe4f4fb, 0x9fd0ea], garden: [0x8fd3f2, 0xffffff], toy: [0xf7b7c0, 0xfbd0d4] }[theme];
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const wall = tex((c, w, h) => {
    c.fillStyle = hex(P[0]); c.fillRect(0, 0, w, h);
    if (theme === 'living') { c.fillStyle = hex(P[1]); c.fillRect(0, 0, w / 2, h); c.fillStyle = '#ffd596'; for (const x of [64, 192]) { c.beginPath(); c.arc(x, 128, 9, 0, 7); c.fill(); } }
    if (theme === 'kitchen') { c.strokeStyle = '#f7fffc'; c.lineWidth = 5; for (let y = 0; y < 2; y++) for (let x = -1; x < 3; x++) c.strokeRect(x * 128 + y * 64, y * 128, 128, 128); }
    if (theme === 'bath') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 4 === 0 ? hex(P[1]) : '#eef9ff'; c.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); }
    if (theme === 'closet') { c.fillStyle = hex(P[1]); for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 30, h); }
    if (theme === 'toy') { c.fillStyle = hex(P[1]); for (const [x, y] of [[64, 64], [192, 192]]) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? 13 : 30; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } }
    if (theme === 'attic') { c.fillStyle = hex(P[1]); for (let i = 0; i < 4; i++) c.fillRect(0, i * 64, w, 4); }
  }, 256, 256, (len + 100) / 4, 10);
  const wm = mesh(new T.PlaneGeometry(len + 100, 40), mat(0xffffff, { map: wall, roughness: 1 }), len / 2, 10, Z, g); wm.castShadow = false;
  mesh(new T.PlaneGeometry(len + 100, 40), mat({ living: 0x8c4a35, kitchen: 0xd97a5b, attic: 0x251b34, bath: 0x4f8fb8, garden: 0x6da343, closet: 0xb98a6a, snow: 0xe6f0fb, roof: 0x7a4a72, toy: 0x8ed0c8 }[theme]), len / 2, -7.2, 8, g).rotation.x = -Math.PI / 2;
  mesh(rbox(len + 100, 1.2, .4), { living: 0xfff0d8, kitchen: 0x2f7f86, attic: 0x55406a, bath: 0xffffff, garden: 0x5a8f38, closet: 0xfff3ff, snow: 0xffffff, roof: 0x8a5580, toy: 0xffffff }[theme], len / 2, -6.6, Z + .2, g);
  const frame = { living: 0xfff3df, kitchen: 0xffffff, attic: 0x6b4a55, bath: 0xffffff, garden: 0xffffff, closet: 0xffffff, snow: 0xffffff, roof: 0x5a3560, toy: 0xffffff }[theme];
  if (theme === 'roof') { const sky = mesh(new T.PlaneGeometry(len + 100, 34), new T.MeshBasicMaterial({ fog: false, map: tex((c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); [[0, '#5b4a9c'], [.35, '#d4628f'], [.62, '#ff9a5a'], [1, '#ffd98a']].forEach(a => q.addColorStop(...a)); c.fillStyle = q; c.fillRect(0, 0, w, h); }, 8, 512) }), len / 2, 9, Z + .05, g); sky.receiveShadow = false; }
  for (let i = 0, x = 7; x < len + 10; x += 13, i++) {
    const s = new T.Group(); s.position.set(x, 0, Z); g.add(s);
    if (theme === 'living') {
      if (i % 3 === 0) { // 窓
        const sky = new T.MeshBasicMaterial({ map: tex((c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4fb6e8'); q.addColorStop(1, '#e8f8ff'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (const [a, b, r] of [[70, 90, 24], [100, 80, 32], [135, 92, 22], [190, 160, 20], [212, 156, 26]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } }) });
        mesh(new T.PlaneGeometry(7, 7), sky, 0, 7, .1, s); for (const q of [-3.6, 0, 3.6]) mesh(rbox(.3, 7.5, .3), frame, q, 7, .2, s); for (const q of [3.4, 7, 10.6]) mesh(rbox(7.5, .3, .3), frame, 0, q, .2, s);
        for (const q of [-4.3, 4.3]) for (let k = 0; k < 4; k++) mesh(cyl(.3, .36, 9, 14), 0x1f8f92, q + (k - 1.5) * .45, 6.6, .5, s);
      } else if (i % 3 === 1) { // ソファとランプ
        const c = 0x2b7f93; mesh(rbox(8, 4, 1.6, .7), c, 0, -.2, .9, s); for (const q of [-2, 2]) mesh(rbox(3.7, 2.2, 1.4, .6), 0x3596a9, q, .4, 1.7, s); for (const q of [-4, 4]) mesh(rbox(1.3, 3.2, 2.6, .55), c, q, -.8, 1.5, s);
        mesh(cyl(.08, .08, 13), 0x6b3d1c, 5.8, -.5, 1, s); mesh(cyl(.9, 1.6, 1.9), glow(0xffd98a, .75), 5.8, 6.4, 1, s);
      } else { for (const [q, y, w, h, c] of [[-2.4, 7.5, 3, 3.8, 0xe8604c], [1.4, 8.4, 2.6, 2.2, 0x2b7f93], [1.4, 5.6, 2.6, 2.2, 0xffc93c]]) { mesh(rbox(w, h, .2, .05), 0x6b3d1c, q, y, .15, s); mesh(rbox(w - .4, h - .4, .1, .02), 0xfff3df, q, y, .25, s); blob(s, mat(c), q, y - .2, .3, w * .24, h * .22, .05); blob(s, mat(c), q + w * .13, y + h * .16, .3, w * .12, w * .12, .05); }
        mesh(cyl(1, .7, 2), 0xe8604c, 0, -.4, 1.4, s); for (let k = 0; k < 9; k++) { const l = blob(s, mat(0x3f8f5f), Math.cos(k * 2.4) * .9, 1.8 + k * .22, 1.4 + Math.sin(k * 2.4) * .5, .3, 1, .12); l.rotation.z = -Math.cos(k * 2.4) * .7; } }
    } else if (theme === 'kitchen') {
      mesh(rbox(10, .35, 2.2, .08), 0xd9a066, 0, 5.2, 1.1, s);
      for (let k = 0; k < 5; k++) { const q = -4 + k * 2, c = [0xe8604c, 0xffc93c, 0x3b9299, 0xf2879b, 0xfff3df][(k + i) % 5];
        if ((k + i) % 3 === 0) { mesh(cyl(.7, .55, 1.3), mat(c, { roughness: .25 }), q, 6, 1.1, s); mesh(new T.TorusGeometry(.35, .1, 10, 24), mat(c, { roughness: .25 }), q + .75, 6, 1.1, s); }
        else if ((k + i) % 3 === 1) { mesh(cyl(.62, .62, 1.9), mat(0xf4fbff, { transparent: true, opacity: .45, roughness: .05 }), q, 6.4, 1.1, s); mesh(cyl(.52, .52, 1.2), c, q, 6.05, 1.1, s); mesh(cyl(.66, .66, .25), 0x8a5a3c, q, 7.4, 1.1, s); }
        else { const p = mesh(cyl(.85, .85, .1, 40), mat(c, { roughness: .2 }), q, 6.3, .7, s); p.rotation.x = 1.35; } }
      mesh(cyl(.04, .04, 8), 0x2a2f3a, 6.5, 15, 3, s); mesh(new T.SphereGeometry(1.4, 32, 16, 0, 7, 0, 1.6), mat(0xe8604c, { side: T.DoubleSide, roughness: .3 }), 6.5, 10.2, 3, s); blob(s, glow(0xfff0b8, 1), 6.5, 10.3, 3, .5);
    } else if (theme === 'bath') {
      if (i % 2 === 0) { // 鏡と洗面台
        const mi = mesh(new T.CircleGeometry(2.6, 48), mat(0xd9f3ff, { metalness: .7, roughness: .08 }), -1, 8, .2, s); mi.scale.y = 1.15; const ri = mesh(new T.TorusGeometry(2.65, .2, 12, 60), 0xf0c96a, -1, 8, .2, s); ri.scale.y = 1.15;
        mesh(rbox(6, .4, 2.2, .15), frame, -1, 3.6, 1.1, s); [[-3.2, 0xf2879b, 1.5], [-2, 0x5fc2b5, 1.1], [.4, 0xffc93c, 1.3], [1.4, 0x8f7ae0, .9]].forEach(([q, c, h]) => { mesh(cyl(.42, .46, h), mat(c, { roughness: .25 }), q, 3.8 + h / 2, 1.1, s); mesh(cyl(.16, .16, .4), frame, q, 4 + h, 1.1, s); mesh(rbox(.5, .14, .2, .05), frame, q + .14, 4.2 + h, 1.1, s); });
      } else { // シャワーとタオル
        const ch = mat(0xdfe8ee, { metalness: .8, roughness: .15 }); mesh(cyl(.1, .1, 11), ch, -3, 6, .5, s); const a = mesh(cyl(.1, .1, 2.4), ch, -3, 11.4, 1.6, s); a.rotation.x = Math.PI / 2; mesh(cyl(.4, 1.2, .5), ch, -3, 11.1, 2.8, s);
        mesh(cyl(.09, .09, 6), ch, 3, 8.6, .9, s).rotation.z = Math.PI / 2; mesh(rbox(2.2, 4.6, .3, .12), mat(0xf2879b, { roughness: 1 }), 2, 6.5, .9, s); mesh(rbox(1.9, 3.6, .3, .12), mat(0xffd98a, { roughness: 1 }), 4.4, 7, .9, s); mesh(rbox(2.24, .4, .34, .05), frame, 2, 4.9, .9, s);
      }
      for (let k = 0; k < 6; k++) blob(s, mat(0xffffff, { transparent: true, opacity: .4, roughness: .02 }), -5 + k * 2.3, 1 + (k * 37 % 11), 2.4, .2 + (k % 3) * .16);
    } else if (theme === 'garden') {
      for (let k = 0; k < 8; k++) { mesh(rbox(1.35, 7.6, .25, .1), frame, -5.6 + k * 1.63, -2.6 + (k % 2) * .25, 1, s); } mesh(rbox(13.2, .5, .2, .05), 0xe7eef0, .1, -.6, .8, s);
      for (const [q, y, k] of [[-3, 11.5, 1.1], [3.4, 14.5, .8]]) for (const [a, b, z] of [[-1.5, 0, 1], [0, .4, 1.5], [1.6, 0, 1.1]]) blob(s, new T.MeshBasicMaterial({ color: 0xffffff }), q + a * k, y + b * k, .5, z * k, z * k * .75, .3);
      if (i % 2 === 0) for (const [q, h] of [[-3.4, 5], [-.6, 6.6], [2.4, 4.6]]) { // ひまわり
        mesh(cyl(.12, .16, h + 6, 10), 0x4f9a33, q, h / 2 - 3, 2, s); for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7, p = blob(s, mat(0xffc21f), q + Math.cos(a) * 1.05, h + Math.sin(a) * 1.05, 2.1, .48, .2, .08); p.rotation.z = a; } blob(s, mat(0x6b3d1c, { roughness: 1 }), q, h, 2.2, .75, .75, .25); for (const z of [1, -1]) { const l = blob(s, mat(0x5bab3a), q + z * .7, h - 3, 2, .8, .28, .08); l.rotation.z = z * .5; }
      } else { mesh(cyl(.6, .8, 14), 0x8a5a3c, 0, 0, -.2, s); for (const [a, b, z] of [[0, 9, 3.4], [-2.6, 7.4, 2.4], [2.6, 7.6, 2.5], [.6, 11.2, 2.3]]) blob(s, mat(0x57a33c, { roughness: 1 }), a, b, .3, z, z * .85, 1.4); for (let k = 0; k < 7; k++) blob(s, mat(0xe8483f, { roughness: .3 }), -3.4 + k * 1.15, 7 + (k * 5 % 4) * 1.1, 2, .3); }
    } else if (theme === 'closet') {
      const ch = mat(0xf0c96a, { metalness: .6, roughness: .25 }); mesh(cyl(.13, .13, 13.2), ch, 0, 11.6, 1, s).rotation.z = Math.PI / 2;
      [[-4.6, 0xe8604c, 0], [-1.6, 0x3aa6d8, 1], [1.4, 0xffc93c, 0], [4.4, 0x5fb08a, 1]].forEach(([q, c0, dress], k) => { // つるした服
        const c = mat([c0, 0xf2879b, 0x8f7ae0][(i + k) % 3 ? 0 : 1 + i % 2], { roughness: 1 }), G = new T.Group(); G.position.set(q, 11.6, 1); G.rotation.y = .25; s.add(G);
        mesh(new T.TorusGeometry(.2, .05, 8, 20, 4.6), ch, 0, .05, 0, G); const bar = mesh(cyl(.07, .07, 2), 0x8a5a3c, 0, -.55, 0, G); bar.rotation.z = Math.PI / 2;
        if (dress) { mesh(cyl(.75, .7, 1.7), c, 0, -1.4, 0, G).scale.z = .45; const sk = mesh(cyl(.7, 1.5, 2.8), c, 0, -3.6, 0, G); sk.scale.z = .45; mesh(cyl(.74, .74, .25), 0xfff3df, 0, -2.25, 0, G).scale.z = .47; }
        else { mesh(rbox(1.9, 3, .6, .25), c, 0, -2.1, 0, G); for (const z of [1, -1]) { const a = mesh(rbox(.62, 2.2, .5, .22), c, 1.15 * z, -1.75, 0, G); a.rotation.z = .3 * z; } for (let y = 0; y < 4; y++) blob(G, mat(0xfff3df), 0, -1.2 - y * .6, .32, .08); }
      });
      if (i % 2) { for (const [q, y, w, h, c] of [[-2.6, -5.4, 4, 2.6, 0xf2879b], [-2.4, -3, 3.2, 2.2, 0x8f7ae0], [2.6, -5.2, 3.6, 3, 0x5fc2b5]]) { mesh(cyl(w / 2, w / 2, h, 40), c, q, y, 1.8, s); mesh(cyl(w / 2 + .12, w / 2 + .12, .5, 40), 0xfff3df, q, y + h / 2, 1.8, s); } }
      else { mesh(rbox(3.4, 8, .4, .15), 0xf0c96a, 0, -1.8, .8, s); mesh(rbox(2.9, 7.5, .42, .1), mat(0xd9f3ff, { metalness: .7, roughness: .1 }), 0, -1.8, .82, s); }
    } else if (theme === 'snow') {
      const w = mat(0xffffff, { roughness: .95 }); for (let k = 0; k < 8; k++) { mesh(rbox(1.35, 6, .25, .1), 0xa9793f, -5.6 + k * 1.63, -3.6, .9, s); blob(s, w, -5.6 + k * 1.63, -.55, .9, .72, .2, .25); }
      for (const [q, y, z] of i % 2 ? [[-3, 0, 1.15], [3.2, -1, .85]] : [[3.4, .4, 1.2]]) { mesh(cyl(.4, .5, 6), 0x7a4e35, q, y - 3, .1, s); for (let k = 0; k < 4; k++) { const R = (3 - k * .6) * z, Y = y + k * 2.1 * z + 1.5; mesh(new T.ConeGeometry(R, 3 * z, 20), 0x2f7d6b, q, Y, .1, s).scale.z = .5; mesh(new T.ConeGeometry(R * .72, 1.9 * z, 20), w, q, Y + .62 * z, .25, s).scale.z = .52; } }
      if (i % 2 === 0) { for (const [y, R] of [[-4.6, 2.2], [-1.6, 1.6], [.8, 1.1]]) blob(s, w, -2.2, y, 2, R, R, R * .8); for (const q of [-.4, .4]) blob(s, mat(0x1b1622), -2.2 + q, 1.1, 2.86, .13); const n = mesh(new T.ConeGeometry(.15, .9, 12), 0xff8a3a, -2.2, .8, 3.2, s); n.rotation.x = Math.PI / 2; const c = mesh(new T.TorusGeometry(1, .26, 12, 32), 0xe8483f, -2.2, -.1, 2, s); c.rotation.x = Math.PI / 2; mesh(cyl(.75, .9, 1), 0x3b5f8f, -2.2, 2.1, 2, s); }
    } else if (theme === 'roof') {
      if (i % 3 === 0) { const sun = mesh(new T.CircleGeometry(2.6, 56), new T.MeshBasicMaterial({ color: 0xfff0b0, fog: false }), 1, 6.4, .12, s); sun.receiveShadow = false; }
      for (const [q, y, k] of [[-3.5, 11, 1], [3.6, 8.6, .75]]) for (const [a, b, z] of [[-1.7, 0, .7], [0, .25, 1.1], [1.8, 0, .8]]) blob(s, new T.MeshBasicMaterial({ color: 0xffc4a8 }), q + a * k, y + b * k, .3, z * k * 1.5, z * k * .5, .15);
      [[-4.2, 5.6, 4.4], [.4, 7.4, 4], [4.6, 4.8, 4]].forEach(([q, h, w], k) => { // 夕日に染まる町なみ
        mesh(rbox(w, h, 1.4, .05), [0x9c5a80, 0x84507f, 0xb06a80][(k + i) % 3], q, -7 + h / 2, .9, s); const R = mesh(new T.ConeGeometry(w * .78, 1.8, 4), 0x4d3a70, q, -6.2 + h, .9, s); R.rotation.y = Math.PI / 4; R.scale.z = .5;
        for (let a = 0; a < 2; a++) for (let b = 0; b < Math.floor(h / 2); b++) mesh(rbox(.8, .9, .1, .03), (a + b + i + k) % 3 ? glow(0xffd27a, .9) : mat(0x5a3a68), q - .9 + a * 1.8, -8 + h - b * 1.9, 1.62, s);
      });
    } else if (theme === 'toy') {
      if (i % 3 === 0) { // ロケットと惑星
        blob(s, mat(0xffffff, { roughness: .3 }), -1, 7, 1.4, 1.3, 3, 1.3); mesh(new T.ConeGeometry(.95, 1.7, 32), 0xe8483f, -1, 9.7, 1.4, s); blob(s, mat(0x5bb8e8, { roughness: .1 }), -1, 7.8, 2.5, .5, .5, .25); for (const q of [-1.2, 1.2]) { const f = mesh(rbox(1, 1.7, .25, .1), 0xe8483f, -1 + q, 4.8, 1.4, s); f.rotation.z = -q * .35; }
        blob(s, mat(0xffc93c), 4, 9.5, 1, 1.1); const q = mesh(new T.TorusGeometry(1.7, .14, 10, 48), 0x8f7ae0, 4, 9.5, 1, s); q.rotation.x = 1.2; q.rotation.y = .3;
      } else if (i % 3 === 1) { // 積み木のお城
        for (const [q, y, w, h, c] of [[-3, -1.6, 2.6, 10, 0x5b6fd1], [3, -1.6, 2.6, 10, 0x5b6fd1], [0, -3, 4, 7, 0xffc93c], [0, 1.4, 2.6, 2, 0xe8604c]]) mesh(rbox(w, h, 2, .15), c, q, y, 1.2, s); for (const q of [-3, 3]) mesh(new T.ConeGeometry(1.8, 2.6, 4), 0xe8483f, q, 4.7, 1.2, s).rotation.y = Math.PI / 4; const p = mesh(cyl(1.2, 1.2, .2, 32), 0x6b3d1c, 0, -3.4, 2.2, s); p.rotation.x = Math.PI / 2;
      } else { // 風船と太鼓
        [[-3, 8, 0xe8483f], [-1, 9.8, 0x3aa6d8], [1.2, 8.4, 0xffc93c]].forEach(([q, y, c]) => { blob(s, mat(c, { roughness: .15 }), q, y, 1.6, 1.1, 1.3, 1.1); mesh(new T.ConeGeometry(.16, .25, 10), c, q, y - 1.35, 1.6, s); mesh(cyl(.02, .02, 9, 6), 0xffffff, q, y - 5.9, 1.6, s); });
        mesh(cyl(1.8, 1.8, 2.4, 40), 0xe8604c, 4, -1.4, 1.8, s); for (const y of [-2.6, -.2]) mesh(cyl(1.92, 1.92, .3, 40), 0xfff3df, 4, y, 1.8, s); mesh(rbox(5, 5.2, 2.4, .1), 0x8f7ae0, 3.4, -5.2, 1.6, s);
      }
    } else {
      if (i % 3 === 0) { const sky = new T.MeshBasicMaterial({ map: tex((c, w, h) => { c.fillStyle = '#1b2a6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let k = 0; k < 60; k++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2); c.fillStyle = '#fff1b8'; c.beginPath(); c.arc(150, 100, 40, 0, 7); c.fill(); }) }); mesh(new T.CircleGeometry(3.4, 48), sky, 0, 8, .1, s); mesh(new T.TorusGeometry(3.5, .3, 14, 60), frame, 0, 8, .15, s); mesh(rbox(.2, 7, .2), frame, 0, 8, .15, s); mesh(rbox(7, .2, .2), frame, 0, 8, .15, s); }
      else { for (const [q, y, w, h, c] of [[-2, -4.6, 5, 5, 0x9a6b45], [-1.6, -.6, 3.6, 3, 0xb98452], [2.8, -5, 3.6, 4, 0x6d4d74], [-1.9, 1.7, 2.2, 1.6, 0x5b6fa8]]) { mesh(rbox(w, h, 2.4, .08), c, q, y, 1.5, s); mesh(rbox(.4, h + .04, 2.44, .02), 0xd9b98a, q, y, 1.5, s); } mesh(cyl(.1, .1, 8), 0x4d3440, 4.8, -2, 1.6, s); blob(s, mat(0xcf7f8d), 4.8, 2, 1.6, 1, 1.6, .8); }
      for (let k = 0; k < 9; k++) blob(s, glow([0xffc93c, 0xff7d8f, 0x7de0d0][k % 3], 1.6), -6 + k * 1.45, 12 - Math.sin(k / 8 * Math.PI) * 1.4, 1.5, .17);
    }
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); return g;
}
