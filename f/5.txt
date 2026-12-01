// Painted-3D kit: three.js models whose surfaces are covered in thick, oriented brush-stroke quads, plus the frame loop,
// shot cutting, hook text and two-voice captions. A scene imports from here and calls run(). Extend this file; don't fork it.
// Contract: window.seek(t) draws frame t and depends only on t. No clocks, no Math.random (use rng / R).
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
export { THREE };

export const W = 1080, H = 1920, TL = window.TL, DUR = TL.total, LN = TL.lines;   // TL comes from voices.py (build/timeline.js)
export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let r = Math.imul(s ^ s >>> 15, 1 | s); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
export const R = rng(5);
export const cl = x => Math.min(1, Math.max(0, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;

export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setClearColor('#120c0b');
export const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 50);

// One brush dab. RGB: bristle streaks; alpha: a ragged-ended shape. The same canvas is the bump map, so paint looks raised.
// Keep the streak contrast low and bumpScale under 1: more than that reads as fur or hay, not paint.
const brush = (() => {
  const c = document.createElement('canvas'); c.width = 160; c.height = 56; const x = c.getContext('2d'), r = rng(9);
  for (let y = 1; y < 55; y += 2) { const a = 3 + r() * 30, b = 157 - r() * 34, v = 188 + r() * 67 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(a, y, b - a, 2.5); }
  for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`; x.fillRect(8 + r() * 50, 3 + r() * 50, 30 + r() * 90, 1.4 + r() * 1.6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
})();
const strokeMat = new THREE.MeshPhongMaterial({ map: brush, bumpMap: brush, bumpScale: 0.7, alphaTest: 0.3, side: THREE.DoubleSide, specular: '#2e2a26', shininess: 18 });
const quad = new THREE.PlaneGeometry(1, 1);

// Cover a mesh in n strokes.
//   len, wid   stroke size in world units (broad dabs, wid about 0.3-0.45 of len, look like paint; thin ones look like grass)
//   dir        preferred direction in the mesh's local space: [x,y,z] or p => [x,y,z]
//   jit        random turn around the surface normal, radians. Low (0.2-0.3) = combed, high (0.7+) = chaotic
//   tilt       lifts one end off the surface. 0.02-0.06 for skin and flat things, up to 0.25 for hair. More reads as fur.
//   colors     base colours, picked at random; accent: [colour, probability]; vary: lightness spread
//   lift       how far strokes float above the surface. Anything drawn on top (face features) must sit beyond lift + tilt.
export function paint(mesh, { n, len, wid, dir = [0, 1, 0], jit = 0.5, colors, accent, lift = 0.008, tilt = 0.22, vary = 0.2 }) {
  const sampler = new MeshSurfaceSampler(mesh).setRandomGenerator(R).build(), inst = new THREE.InstancedMesh(quad, strokeMat, n);
  const p = new THREE.Vector3(), nrm = new THREE.Vector3(), d = new THREE.Vector3(), b = new THREE.Vector3(), nn = new THREE.Vector3(), m = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    sampler.sample(p, nrm);
    d.fromArray(typeof dir === 'function' ? dir(p) : dir); d.addScaledVector(nrm, -d.dot(nrm));
    if (d.lengthSq() < 1e-4) d.set(nrm.y, nrm.z, nrm.x).addScaledVector(nrm, -d.dot(nrm));
    d.normalize().applyQuaternion(q.setFromAxisAngle(nrm, (R() - 0.5) * 2 * jit)); b.crossVectors(nrm, d);
    const a = (R() - 0.25) * 2 * tilt; d.multiplyScalar(Math.cos(a)).addScaledVector(nrm, Math.sin(a)); nn.crossVectors(d, b);
    const big = R() < 0.18 ? 1.7 : 1, L = len * (0.55 + 0.9 * R()) * big, Wd = wid * (0.6 + 0.8 * R()) * big;
    p.addScaledVector(nrm, lift * (0.3 + 1.4 * R()));
    m.makeBasis(d.clone().multiplyScalar(L), b.clone().multiplyScalar(Wd), nn).setPosition(p); inst.setMatrixAt(i, m);
    col.set(accent && R() < accent[1] ? accent[0] : colors[Math.floor(R() * colors.length)]).offsetHSL((R() - 0.5) * 0.04, (R() - 0.5) * 0.14, (R() - 0.5) * vary); inst.setColorAt(i, col);
  }
  mesh.add(inst); return mesh;
}
export const solid = c => new THREE.MeshLambertMaterial({ color: c });
// A painted part: geometry + base colour + position + one or more paint() option sets. Bake any scaling into the geometry
// (geo.scale(...)), not the mesh, or the strokes are distorted. Strokes are children of the mesh, so they follow it.
export function part(geo, color, at, opts, parent = scene) { const m = new THREE.Mesh(geo, solid(color)); m.position.set(...at); parent.add(m); for (const o of [].concat(opts)) paint(m, o); return m; }
export const shades = c => { const k = new THREE.Color(c); return [c, '#' + k.clone().offsetHSL(0, 0, 0.1).getHexString(), '#' + k.clone().offsetHSL(0, 0.03, -0.1).getHexString()]; };
// Flat unpainted shapes for features drawn over the paint (eyes, brows, mouths, dashes).
export const ink = new THREE.MeshBasicMaterial({ color: '#2a1a17' }), white = new THREE.MeshBasicMaterial({ color: '#f1ebe0' });
export const feat = (parent, geo, mat, x, y, z, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; parent.add(m); return m; };

// Voice helpers: loudness (0..1) of a speaker at time t, and whether a speaker's line is in progress.
export const ampAt = (who, t) => { const f = t * TL.fps, i = Math.floor(f), a = TL.amp[who]; return lerp(a[i] || 0, a[i + 1] || 0, f - i); };
export const speaking = (who, t) => LN.some(l => l.who === who && t > l.t0 - 0.2 && t < l.t1 + 0.2);

const noise = document.createElement('canvas'); noise.width = W; noise.height = H;
{ const x = noise.getContext('2d'), d = x.createImageData(W, H), r = rng(3); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + (r() - 0.5) * 120; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
const STYLES = { default: { font: '700 64px "Avenir Next", "Helvetica Neue", sans-serif', color: '#fff' }, second: { font: 'italic 600 70px "Baskerville", "Georgia", serif', color: '#f6d44a' } };

// Start the film.
//   cams     { name: [fromPos, toPos, lookAt] }  each a [x,y,z]; the camera drifts from -> to over the shot
//   order    one cam name per line of dialogue: the picture cuts on each change of speaker
//   opening  cam name for the first shot (the hook image); it holds until `openingHold` seconds into the first line
//   hook     up to two short rows of text, on screen from the very first frame until `hookUntil` seconds
//   update   (t, shot) => void: pose everything for time t
//   styles   { speaker: {font, color} } caption style per speaker; defaults: first speaker white sans, others yellow italic serif
//   capY     caption centre line (px). Instagram's interface covers roughly the bottom third and the top 14%.
export function run({ cams, order, opening, openingHold = 1.3, hook = [], hookUntil = 2.3, update, styles = {}, capY = 1215 }) {
  const SHOTS = opening ? [{ t0: 0, t1: LN[0].t0 + openingHold, cam: opening }] : [];
  LN.forEach((l, i) => SHOTS.push({ t0: SHOTS.length ? SHOTS[SHOTS.length - 1].t1 : 0, t1: i < LN.length - 1 ? (l.t1 + LN[i + 1].t0) / 2 : DUR, cam: order[i] }));
  const first = LN[0].who, style = who => styles[who] || (who === first ? STYLES.default : STYLES.second);
  const out = document.getElementById('c'), g = out.getContext('2d');
  window.seek = t => {
    const sh = SHOTS.find(s => t < s.t1) || SHOTS[SHOTS.length - 1], k = sm((t - sh.t0) / (sh.t1 - sh.t0)), [p0, p1, look] = cams[sh.cam];
    camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k)); camera.lookAt(...look);
    update(t, sh);
    renderer.render(scene, camera);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(renderer.domElement, 0, 0);
    const v = g.createRadialGradient(W / 2, H * 0.45, 420, W / 2, H * 0.5, 1150); v.addColorStop(0, 'rgba(8,4,10,0)'); v.addColorStop(1, 'rgba(8,4,10,.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.14; g.drawImage(noise, 0, 0); g.globalCompositeOperation = 'source-over';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.92)'; g.shadowOffsetY = 3;
    const cap = TL.caps.find(c => t >= c.t0 - 0.05 && t < c.t1);
    if (cap) { const words = cap.text.split(' '), st = style(cap.who); let rows = [cap.text];
      if (cap.text.length > 18) { let best = 1, d = 1e9; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' ').length, dd = Math.abs(a - cap.text.length / 2); if (dd < d) { d = dd; best = i; } } rows = [words.slice(0, best).join(' '), words.slice(best).join(' ')]; }
      g.globalAlpha = sm(Math.min((t - cap.t0 + 0.05) / 0.12, (cap.t1 - t) / 0.12)); g.font = st.font; g.shadowBlur = 14; g.fillStyle = st.color;
      rows.forEach((s, i) => g.fillText(s, W / 2, capY - (rows.length - 1) * 40 + i * 80)); }
    const ha = 1 - sm((t - hookUntil) / 0.4);          // the hook: on screen from frame one. There is deliberately no fade-in.
    if (ha > 0 && hook.length) { g.globalAlpha = ha; g.font = '800 96px "Avenir Next", "Helvetica Neue", sans-serif'; g.shadowBlur = 22; g.fillStyle = '#fff'; hook.forEach((s, i) => g.fillText(s, W / 2, 430 + i * 112)); }
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.globalAlpha = sm((t - DUR + 1) / 0.9); g.fillStyle = '#0c0808'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  };
  window.DUR = DUR; window.READY = true;
  const qs = new URLSearchParams(location.search);   // opened in a browser it plays; ?t=5.2 shows one frame; ?render=1 is driven by render.mjs
  if (qs.has('t')) window.seek(+qs.get('t')); else if (!qs.has('render')) { const t0 = performance.now(); (function f() { window.seek(((performance.now() - t0) / 1000) % DUR); requestAnimationFrame(f); })(); }
}
