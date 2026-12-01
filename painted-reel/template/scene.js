// Example scene: "How wonderful for him". A man at a table talks with an apple about envying a friend's new house.
// Replace everything here for a new reel: build the set and cast with part()/paint(), list the cameras, pose things in update(t).
import { THREE, R, TL, LN, scene, paint, part, shades, solid, feat, ink, white, ampAt, speaking, cl, sm, run } from './kit.js';

// ---- the room: a swirling dark wall, a night window, a crowded bookshelf, a wooden table
part(new THREE.PlaneGeometry(9, 5), '#24150f', [0, 2.2, -1.12], { n: 9000, len: 0.34, wid: 0.03, jit: 0.25, tilt: 0.05, colors: ['#4a2c1e', '#33201a', '#5e3a26', '#27170f', '#6b4630'], accent: ['#8a5c3c', 0.06], dir: p => [Math.sin(p.y * 1.9 + p.x * 0.7), Math.cos(p.x * 1.5 + 0.4), 0] });
part(new THREE.PlaneGeometry(0.7, 2.6), '#161f52', [1.42, 1.7, -1.08], { n: 1100, len: 0.24, wid: 0.045, jit: 0.2, tilt: 0.06, colors: ['#22368a', '#2c47a8', '#1a2766', '#3d5fc4', '#151d4d'], accent: ['#9fb4ff', 0.05] });
const BOOKS = ['#1f2f6b', '#1d5a55', '#b98a2c', '#cfc8b2', '#8f2a28', '#767b84', '#a8562a', '#2a6240', '#4a2a58', '#17203f', '#a8977a', '#1a2a50', '#242a3a'];
for (let s = 0; s < 6; s++) {
  const y = 0.62 + s * 0.46;
  part(new THREE.BoxGeometry(2.5, 0.045, 0.3), '#2e170c', [-0.1, y - 0.025, -0.92], { n: 420, len: 0.22, wid: 0.028, jit: 0.15, tilt: 0.05, dir: [1, 0, 0], colors: ['#5a3018', '#472510', '#6b3b1e', '#33190b'] });
  for (let x = -1.32; x < 1.1;) {
    const lying = R() < 0.16, w = lying ? 0.26 + R() * 0.08 : 0.045 + R() * 0.06, h = lying ? 0.05 + R() * 0.05 : 0.24 + R() * 0.14, c = BOOKS[Math.floor(R() * BOOKS.length)];
    const bk = part(new THREE.BoxGeometry(w, h, 0.2), c, [x + w / 2, y + h / 2, -0.92], { n: lying ? 70 : 54, len: lying ? 0.12 : 0.17, wid: 0.03, jit: 0.2, tilt: 0.04, dir: lying ? [1, 0, 0] : [0, 1, 0], colors: shades(c), accent: ['#f3ead0', 0.08], lift: 0.005, vary: 0.24 });
    if (!lying && R() < 0.2) bk.rotation.z = (R() - 0.5) * 0.22;
    x += w + 0.01;
  }
}
for (const x of [-1.37, 1.17]) part(new THREE.BoxGeometry(0.07, 3.0, 0.32), '#2e170c', [x, 1.75, -0.92], { n: 360, len: 0.24, wid: 0.03, jit: 0.12, tilt: 0.05, colors: ['#5a3018', '#472510', '#33190b'] });
part(new THREE.BoxGeometry(3.4, 0.07, 1.1), '#3a2012', [0, 0.74, 0.62], { n: 2400, len: 0.26, wid: 0.04, jit: 0.14, tilt: 0.05, dir: [1, 0, 0.1], colors: ['#7a4a26', '#5e371b', '#8f5c32', '#4a2a14'], accent: ['#c08a52', 0.06] });

// ---- the sitter: an original figure built from simple forms (not a likeness of anyone)
const SKIN = ['#f0c9a8', '#e8bb98', '#f6d6b8', '#e0ae8a', '#f9dfc6'], KNIT = ['#6f93a8', '#5d8198', '#86a8ba', '#4f7189', '#9bb9c8', '#b4cbd6'];
const knit = (n, len, wid) => [{ n: n * 0.6 | 0, len: len * 0.95, wid: wid * 1.4, jit: 0.3, tilt: 0.05, dir: p => [0.35 * Math.sign(p.x || 1), -1, 0.1], colors: KNIT, vary: 0.1 },
  { n: n * 0.1 | 0, len: len * 0.7, wid, jit: 0.4, tilt: 0.06, colors: ['#c4d8e2', '#aecbd8'], lift: 0.014, vary: 0.06 }, { n: n * 0.02 | 0, len: len * 0.7, wid: wid * 0.7, jit: 0.25, tilt: 0.04, dir: [1, 0.15, 0], colors: ['#8a4a55', '#7a3f48'], lift: 0.02, vary: 0.06 }];
const body = new THREE.Group(); scene.add(body);
part(new THREE.SphereGeometry(1, 36, 26).scale(0.31, 0.4, 0.22), '#4f7189', [0, 1.0, 0], knit(2600, 0.15, 0.045), body);
part(new THREE.CapsuleGeometry(0.125, 0.44, 8, 18).rotateZ(Math.PI / 2), '#4f7189', [0, 1.26, 0], knit(900, 0.14, 0.042), body);
for (const e of [-1, 1]) {
  part(new THREE.CapsuleGeometry(0.095, 0.3, 8, 14).rotateX(-0.35).rotateZ(e * 0.16), '#4f7189', [e * 0.37, 1.06, 0.08], knit(620, 0.13, 0.04), body);
  part(new THREE.CapsuleGeometry(0.08, 0.34, 8, 14).rotateX(Math.PI / 2 - 0.12).rotateY(-e * 0.55), '#4f7189', [e * 0.27, 0.86, 0.38], knit(560, 0.12, 0.038), body);
  part(new THREE.SphereGeometry(1, 20, 14).scale(0.085, 0.045, 0.1), '#e8bb98', [e * 0.1, 0.815, 0.6], { n: 260, len: 0.07, wid: 0.03, jit: 0.4, tilt: 0.03, dir: [0, 0, 1], colors: SKIN, lift: 0.005, vary: 0.06 }, body);
}
part(new THREE.CylinderGeometry(0.07, 0.085, 0.22, 16), '#e0ae8a', [0, 1.42, 0.01], { n: 220, len: 0.07, wid: 0.028, jit: 0.4, tilt: 0.03, colors: SKIN, lift: 0.004, vary: 0.06 }, body);
const head = new THREE.Group(); head.position.set(0, 1.64, 0.03); body.add(head);
const skin = (n, len) => ({ n: n * 0.7 | 0, len: len * 1.35, wid: len * 0.6, jit: 0.45, tilt: 0.02, dir: [0.2, -1, 0], colors: SKIN, accent: ['#e3a092', 0.05], lift: 0.004, vary: 0.06 });
part(new THREE.SphereGeometry(1, 40, 30).scale(0.185, 0.225, 0.2), '#eac09e', [0, 0, 0], skin(2300, 0.055), head);
part(new THREE.SphereGeometry(1, 30, 22).scale(0.14, 0.15, 0.162), '#e8bb98', [0, -0.118, 0.024], [skin(1100, 0.05), { n: 150, len: 0.014, wid: 0.004, jit: 0.6, tilt: 0.03, colors: ['#8a6c5e', '#735648'], lift: 0.007, dir: [0.3, -1, 0], vary: 0.05 }], head);
part(new THREE.ConeGeometry(0.03, 0.085, 10).rotateX(Math.PI / 2 - 0.5), '#e0ae8a', [0, -0.03, 0.2], { n: 150, len: 0.035, wid: 0.014, jit: 0.5, colors: ['#e8bb98', '#e0ae8a', '#f6d6b8'], lift: 0.003, tilt: 0.04, vary: 0.05 }, head);
for (const e of [-1, 1]) part(new THREE.SphereGeometry(1, 14, 10).scale(0.026, 0.05, 0.03), '#e0ae8a', [e * 0.186, -0.015, -0.01], { n: 70, len: 0.03, wid: 0.012, jit: 0.6, colors: SKIN, lift: 0.003, vary: 0.06 }, head);
part(new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.36).scale(0.2, 0.238, 0.214), '#3a363f', [0, 0.03, -0.03],
  [{ n: 900, len: 0.1, wid: 0.04, jit: 0.9, tilt: 0.25, dir: p => [p.x, 0.25, p.z + 0.25], colors: ['#55505b', '#3f3b45', '#77707f', '#2c2930'], lift: 0.014, vary: 0.2 },
   { n: 260, len: 0.07, wid: 0.028, jit: 1.2, tilt: 0.3, colors: ['#b9b3c2', '#d8d3de', '#8f899a'], lift: 0.026 }], head);
// face features are flat dark shapes and dashes drawn over the paint; they sit well beyond the strokes' lift so nothing covers them
const iris = new THREE.MeshBasicMaterial({ color: '#3a2418' });
const zAt = (x, y) => 0.2 * Math.sqrt(Math.max(0.05, 1 - (x / 0.185) ** 2 - (y / 0.225) ** 2));
const eyes = [-1, 1].map(e => {
  const x = e * 0.072, y = 0.03, z = zAt(x, y) + 0.016;
  const wh = feat(head, new THREE.SphereGeometry(1, 16, 10).scale(0.036, 0.021, 0.006), white, x, y, z);
  const ir = feat(head, new THREE.CircleGeometry(0.0155, 18), iris, x, y, z + 0.008), lid = feat(head, new THREE.BoxGeometry(0.078, 0.008, 0.004), ink, x, y + 0.02, z + 0.009, e * -0.06);
  feat(head, new THREE.BoxGeometry(0.05, 0.004, 0.004), new THREE.MeshBasicMaterial({ color: '#b98a72' }), x, y - 0.03, z + 0.006, e * 0.08);
  const brow = feat(head, new THREE.BoxGeometry(0.074, 0.016, 0.004), ink, x, y + 0.058, z + 0.012, e * -0.12);
  for (let k = 0; k < 16; k += 2) { const a = k / 16 * Math.PI * 2; feat(head, new THREE.BoxGeometry(0.018, 0.004, 0.003), ink, x + Math.cos(a) * 0.055, y - 0.004 + Math.sin(a) * 0.05, z + 0.022, a + Math.PI / 2); }   // dashed glasses
  return { ir, lid, brow, wh, x, y, e };
});
feat(head, new THREE.BoxGeometry(0.034, 0.004, 0.003), ink, 0, 0.034, 0.232);
const mouth = feat(head, new THREE.SphereGeometry(1, 16, 10).scale(0.042, 0.012, 0.004), ink, 0, -0.118, 0.202), teeth = feat(head, new THREE.BoxGeometry(0.046, 0.006, 0.003), white, 0, -0.112, 0.206);

// ---- the apple on the table: the second voice. Round, with a two-leaf sprout.
const AP = [0.5, 0.905, 0.8], apple = new THREE.Group(); apple.position.set(...AP); scene.add(apple);
part(new THREE.SphereGeometry(1, 36, 26).scale(0.135, 0.125, 0.135), '#d95663', [0, 0, 0], [{ n: 1500, len: 0.06, wid: 0.026, jit: 0.4, tilt: 0.04, dir: p => [p.x * 0.6, -1, p.z * 0.6], colors: ['#e8707a', '#d95663', '#f08b8e', '#c9434f', '#e2606b'], accent: ['#f6c0a8', 0.05], lift: 0.004, vary: 0.1 },
  { n: 160, len: 0.045, wid: 0.02, jit: 0.5, tilt: 0.05, colors: ['#f9c9c0', '#f6aba6'], lift: 0.009, dir: [0.4, -1, 0], vary: 0.05 }], apple);
const sprout = new THREE.Group(); sprout.position.set(0, 0.118, 0); apple.add(sprout);
part(new THREE.CylinderGeometry(0.008, 0.01, 0.06, 8), '#4d7a45', [0, 0.03, 0], { n: 30, len: 0.03, wid: 0.008, jit: 0.2, colors: ['#5b8a50', '#476f40'], lift: 0.002, tilt: 0.02 }, sprout);
for (const e of [-1, 1]) { const lf = part(new THREE.SphereGeometry(1, 14, 10).scale(0.045, 0.008, 0.022), '#6fbf8f', [e * 0.04, 0.065, 0], { n: 110, len: 0.035, wid: 0.014, jit: 0.3, tilt: 0.03, dir: [1, 0, 0], colors: ['#6fbf8f', '#58a878', '#8fd4a6'], lift: 0.003, vary: 0.08 }, sprout); lf.rotation.z = e * 0.45; }
const aEyes = [-1, 1].map(e => { const m = feat(apple, new THREE.SphereGeometry(1, 14, 10).scale(0.015, 0.021, 0.004), ink, e * 0.045, 0.024, 0.146); feat(m, new THREE.CircleGeometry(0.22, 8), white, 0.25, 0.3, 1.2); return m; });
const aMouth = feat(apple, new THREE.SphereGeometry(1, 14, 10).scale(0.026, 0.007, 0.004), ink, 0, -0.03, 0.148);
// ---- the phone on the table, glowing with the friend's new house. Left unpainted so the screen stays readable.
const phone = new THREE.Group(); phone.position.set(-0.46, 0.80, 0.74); phone.rotation.y = 0.35; scene.add(phone);
phone.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.29), solid('#1a1a22')));
{ const c = document.createElement('canvas'); c.width = 260; c.height = 520; const x = c.getContext('2d'), g2 = x.createLinearGradient(0, 0, 0, 520); g2.addColorStop(0, '#ffd9a0'); g2.addColorStop(1, '#f6a56b'); x.fillStyle = g2; x.fillRect(0, 0, 260, 520);
  x.fillStyle = '#fff6e0'; x.fillRect(70, 250, 120, 110); x.fillStyle = '#c8553d'; x.beginPath(); x.moveTo(50, 255); x.lineTo(130, 170); x.lineTo(210, 255); x.fill(); x.fillStyle = '#7a4a26'; x.fillRect(115, 300, 30, 60);
  x.fillStyle = '#e8463d'; x.beginPath(); x.arc(60, 440, 16, 0, 7); x.fill(); x.fillStyle = '#fff6e0'; x.fillRect(90, 430, 120, 10); x.fillRect(90, 452, 80, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.132, 0.27).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t })); m.position.y = 0.0075; phone.add(m); }
const phoneGlow = new THREE.PointLight('#ffc27a', 0.8, 1.2, 2); phoneGlow.position.set(-0.46, 0.95, 0.74); scene.add(phoneGlow);

// ---- light: warm lamp; the room turns cold while envy has hold, and warms again after the turn line
const amb = new THREE.AmbientLight('#ffe8d6', 0.85), lamp = new THREE.PointLight('#ffd9a8', 9, 5.5, 1.6), moon = new THREE.DirectionalLight('#8aa8ff', 0.3), rim = new THREE.PointLight('#ff9a6a', 1.2, 4, 2), appleFill = new THREE.PointLight('#ffe0c0', 0.7, 1.3, 2);
lamp.position.set(-1.5, 2.3, 1.6); moon.position.set(2.2, 2.2, 1.4); rim.position.set(0.9, 1.9, -0.5); appleFill.position.set(0.75, 1.15, 1.25); scene.add(amb, lamp, moon, rim, appleFill);

const TURN = LN[TL.turn];   // the line where he says it and the mood changes
function update(t) {
  const b = Math.sin(t * Math.PI * 2 / 4.5), aS = ampAt('S', t), aA = ampAt('A', t), listen = speaking('A', t) ? 1 : 0, atPhone = 1 - sm((t - LN[0].t0 - 0.6) / 0.8);
  const shut = t > TURN.t0 - 0.9 && t < TURN.t1 + 0.5, light = sm((t - TURN.t1 - 0.3) / 3);                // he closes his eyes to say it; afterwards the room warms
  const cool = cl(0.3 + 0.7 * sm((t - LN[2].t0) / 2.5)) * (1 - light);
  body.scale.set(1 + 0.008 * b, 1 + 0.012 * b, 1 + 0.02 * b);
  head.rotation.set(0.04 - 0.03 * b + 0.22 * atPhone + 0.05 * aS, 0.32 * listen * (1 - atPhone) - 0.25 * atPhone + 0.05 * Math.sin(t * 0.7), 0.03 * Math.sin(t * 0.9));
  const blink = shut || (t % 3.3) < 0.13;
  for (const e of eyes) { e.ir.position.x = e.x + 0.012 * listen - 0.008 * atPhone; e.ir.position.y = e.y - 0.006 * atPhone; e.ir.scale.y = blink ? 0.1 : 1; e.wh.scale.y = blink ? 0.12 : 1; e.lid.position.y = e.y + (blink ? 0.002 : 0.02 - 0.006 * cool); e.brow.rotation.z = e.e * (-0.12 - 0.22 * cool + 0.3 * light); }
  mouth.scale.set(1 - 0.25 * aS, 1 + 3.2 * aS, 1); teeth.visible = aS > 0.4;                              // mouths follow loudness; this is not lip-sync
  apple.position.y = AP[1] + 0.006 * Math.sin(t * 2.3) + 0.012 * aA; apple.scale.set(1 - 0.03 * aA, 1 + 0.06 * aA, 1 - 0.03 * aA); apple.rotation.set(0, 0.06 + 0.08 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 1.7) * (0.3 + aA));
  sprout.rotation.z = 0.12 * Math.sin(t * 2.1) + 0.25 * aA * Math.sin(t * 17); aMouth.scale.set(1 - 0.3 * aA, 1 + 3.4 * aA, 1);
  const ab = (t % 4.1) < 0.12; for (const e of aEyes) e.scale.y = ab ? 0.12 : 1;
  lamp.intensity = 9 * (1 - 0.8 * cool) * (1 + 0.03 * Math.sin(t * 9)) + 3 * light; moon.intensity = 0.3 + 2.8 * cool; rim.intensity = 1.2 * (1 - cool) + 1.2 * light; amb.color.set(cool > 0.5 ? '#cfd8ff' : '#ffe8d6');
  phoneGlow.intensity = 0.8 + 0.15 * Math.sin(t * 6);
}

run({
  // name: [camera from, camera to, look at]. D: the phone insert. A*: the sitter, wide to close. B*: the apple. C: both, from the side.
  cams: { D: [[-0.3, 1.5, 1.5], [-0.36, 1.36, 1.36], [-0.46, 0.8, 0.74]], A: [[0.42, 1.42, 2.75], [0.2, 1.45, 2.5], [0, 1.3, 0]], A2: [[0.26, 1.5, 2.05], [0.14, 1.52, 1.85], [0, 1.44, 0]], A3: [[0.1, 1.58, 1.34], [0.04, 1.58, 1.2], [0, 1.5, 0]],
    B: [[0.62, 1.02, 2.25], [0.58, 1.0, 2.1], [0.5, 0.96, 0.8]], B2: [[0.6, 1.0, 2.1], [0.54, 0.98, 1.85], [0.5, 0.95, 0.8]], C: [[1.95, 1.3, 2.15], [1.8, 1.32, 2.3], [0.2, 1.12, 0.4]] },
  order: ['A', 'B', 'A2', 'B', 'C', 'B2', 'A2', 'B', 'A3', 'B', 'A2', 'C'],   // one per line of script.json
  opening: 'D', hook: ['Jealous of your', "friend's new house?"], update,
});
