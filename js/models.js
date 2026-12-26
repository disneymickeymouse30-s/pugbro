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
  } else {
    blob(g, mat(0xc9b8e8), 0, .45, 0, .36, .26, .26); blob(g, mat(0x5e4b8b), .3, .5, 0, .2);
    for (const z of [.1, -.1]) { blob(g, glow(0xffe27a, 1), .44, .55, z, .07); const a = mesh(cyl(.015, .015, .4, 6), 0x5e4b8b, .36, .8, z * 1.6, g); a.rotation.z = -.5; }
    r.userData.wings = [1, -1].map(s => { const w = new T.Group(); w.position.set(-.02, .58, .1 * s); g.add(w); blob(w, mat(0xe9dcff, { emissive: 0x8d74c9, emissiveIntensity: .35 }), -.05, 0, .42 * s, .34, .03, .42); blob(w, glow(0xffb3d1, .4), -.05, .02, .5 * s, .12, .03, .14); return w; });
  }
  r.userData.g = g; return r;
}
export function makeBoss() {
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
    const [a, b, side] = { living: ['#c98a52', '#6b3d1c', 0xa8653a], kitchen: ['#f3ede2', '#b9ab98', 0x2f7f86], attic: ['#7d5b52', '#38252c', 0x4d3440] }[theme];
    const top = mat(0xffffff, { map: tex(wood(a, b), 512, 512, w / 8, .6), roughness: theme === 'kitchen' ? .3 : .6 });
    mesh(rbox(w, .4, D, .1), top, cx, -.2, 0, g);
    if (theme === 'kitchen') { mesh(new T.BoxGeometry(w - .3, h - .4, D - .5), side, cx, -h / 2 - .2, 0, g); const n = Math.max(1, Math.round(w / 3.2)); for (let k = 0; k < n; k++) { const q = (w - .5) / n, x = .25 + q * (k + .5); mesh(rbox(q - .2, 1.5, .12), 0x3b9299, x, -1.4, D / 2 - .23, g); mesh(rbox(.7, .1, .14, .04), mat(0xf0c96a, { metalness: .6, roughness: .3 }), x, -1.1, D / 2 - .08, g); mesh(rbox(q - .2, h - 3, .12), 0x3b9299, x, -h / 2 - 1.1, D / 2 - .23, g); } }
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
  const g = new T.Group(), Z = -8.5, P = { living: [0xf4b56a, 0xe9a052], kitchen: [0xbfe3dc, 0xffffff], attic: [0x3b2f5c, 0x2a2147] }[theme];
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const wall = tex((c, w, h) => {
    c.fillStyle = hex(P[0]); c.fillRect(0, 0, w, h);
    if (theme === 'living') { c.fillStyle = hex(P[1]); c.fillRect(0, 0, w / 2, h); c.fillStyle = '#ffd596'; for (const x of [64, 192]) { c.beginPath(); c.arc(x, 128, 9, 0, 7); c.fill(); } }
    if (theme === 'kitchen') { c.strokeStyle = '#f7fffc'; c.lineWidth = 5; for (let y = 0; y < 2; y++) for (let x = -1; x < 3; x++) c.strokeRect(x * 128 + y * 64, y * 128, 128, 128); }
    if (theme === 'attic') { c.fillStyle = hex(P[1]); for (let i = 0; i < 4; i++) c.fillRect(0, i * 64, w, 4); }
  }, 256, 256, (len + 100) / 4, 10);
  const wm = mesh(new T.PlaneGeometry(len + 100, 40), mat(0xffffff, { map: wall, roughness: 1 }), len / 2, 10, Z, g); wm.castShadow = false;
  mesh(new T.PlaneGeometry(len + 100, 40), mat({ living: 0x8c4a35, kitchen: 0xd97a5b, attic: 0x251b34 }[theme]), len / 2, -7.2, 8, g).rotation.x = -Math.PI / 2;
  mesh(rbox(len + 100, 1.2, .4), { living: 0xfff0d8, kitchen: 0x2f7f86, attic: 0x55406a }[theme], len / 2, -6.6, Z + .2, g);
  const frame = { living: 0xfff3df, kitchen: 0xffffff, attic: 0x6b4a55 }[theme];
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
    } else {
      if (i % 3 === 0) { const sky = new T.MeshBasicMaterial({ map: tex((c, w, h) => { c.fillStyle = '#1b2a6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let k = 0; k < 60; k++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2); c.fillStyle = '#fff1b8'; c.beginPath(); c.arc(150, 100, 40, 0, 7); c.fill(); }) }); mesh(new T.CircleGeometry(3.4, 48), sky, 0, 8, .1, s); mesh(new T.TorusGeometry(3.5, .3, 14, 60), frame, 0, 8, .15, s); mesh(rbox(.2, 7, .2), frame, 0, 8, .15, s); mesh(rbox(7, .2, .2), frame, 0, 8, .15, s); }
      else { for (const [q, y, w, h, c] of [[-2, -4.6, 5, 5, 0x9a6b45], [-1.6, -.6, 3.6, 3, 0xb98452], [2.8, -5, 3.6, 4, 0x6d4d74], [-1.9, 1.7, 2.2, 1.6, 0x5b6fa8]]) { mesh(rbox(w, h, 2.4, .08), c, q, y, 1.5, s); mesh(rbox(.4, h + .04, 2.44, .02), 0xd9b98a, q, y, 1.5, s); } mesh(cyl(.1, .1, 8), 0x4d3440, 4.8, -2, 1.6, s); blob(s, mat(0xcf7f8d), 4.8, 2, 1.6, 1, 1.6, .8); }
      for (let k = 0; k < 9; k++) blob(s, glow([0xffc93c, 0xff7d8f, 0x7de0d0][k % 3], 1.6), -6 + k * 1.45, 12 - Math.sin(k / 8 * Math.PI) * 1.4, 1.5, .17);
    }
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); return g;
}
