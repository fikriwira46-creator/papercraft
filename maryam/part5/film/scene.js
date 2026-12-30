// Part 5: 'Jangan rendahkan dirimu' - human dignity (QS Al-Isra 70). Nineteen stage dioramas with MOVING mechanisms.
// People are seen from behind (no faces); the angels named in the narration are never shown. A gold star = worth.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { polarCameraPos } from 'papercraft/lib/paper-motion.js';
import { createHarness, MOODS } from './harness.js';

document.fonts.add(await new FontFace('Schehera', 'url(./fonts/scheherazade-new-arabic-400-normal.woff2)').load());
document.fonts.add(await new FontFace('Baloo', 'url(./fonts/baloo-2-latin-800-normal.woff2)', { weight: '800' }).load());
await document.fonts.load('40px Amiri', 'مريم').catch(() => {});

const C = {
  night: '#232d63', night2: '#3a4a8c', dusk: '#5a4f93', teal: '#2f8082', tealD: '#1f5a60', cream: '#f4e8c8', creamD: '#e3d0a4',
  gold: '#e9b43f', goldD: '#c98a22', rose: '#dc93a8', roseD: '#b66683', terra: '#cb6240', terraD: '#9c4630', plum: '#6d4d8c', plumD: '#4c3366',
  sage: '#86a66f', sageD: '#5a7e52', sand: '#e6c590', sandD: '#c9a468', peach: '#f2b98b', sky: '#9cb9e0', ink: '#3a2a2a', wood: '#a86c3e',
  olive: '#7d8f4e', oliveD: '#566a36', water: '#7fb9d0', dove: '#f1e6cc', wine: '#7a2f3f',
};
const D = P2.draw2, { shade, mix } = P2;
const ST = Array.from({ length: 19 }, (_, i) => [[-66, -22, 22, 66][i % 4], -88 + 44 * Math.floor(i / 4)]);
const N = ST.length;
const START = [0, 2.4, 7.2, 15.3, 19.1, 25.2, 32.65, 37.7, 42.9, 45.95, 52.6, 57.1, 60.9, 65.7, 69.9, 73.9, 79.9, 84.05, 86.6], END = 91.6;
const WORLD = [
  { g: '#e6a878', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
  { g: '#6a78ac', m: ['#fff3d0', '#5a6a8a'], mood: 'dusk' },
  { g: '#f0cf90', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
  { g: '#8cc8a8', m: ['#fff3d0', '#b98a4a'], mood: 'day' },
  { g: '#4f86b8', m: ['#fff3d0', '#b98a4a'], mood: 'day' },
  { g: '#a5cc90', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
  { g: '#b88ab0', m: ['#fff3d0', '#5a6a8a'], mood: 'dusk' },
  { g: '#8cc0ac', m: ['#fff3d0', '#b98a4a'], mood: 'day' },
  { g: '#efc97e', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
  { g: '#35417e', m: ['#fff3d0', '#5a6a8a'], mood: 'night', spark: 1 },
  { g: '#2a6468', m: ['#fff3d0', '#5a6a8a'], mood: 'dusk' },
  { g: '#b4d28e', m: ['#fff3d0', '#b98a4a'], mood: 'day' },
  { g: '#9cc4d8', m: ['#fff3d0', '#b98a4a'], mood: 'day' },
  { g: '#d8a0ac', m: ['#fff3d0', '#5a6a8a'], mood: 'dusk' },
  { g: '#e08a58', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
  { g: '#a4d08a', m: ['#fff3d0', '#b98a4a'], mood: 'day' },
  { g: '#8482b0', m: ['#fff3d0', '#5a6a8a'], mood: 'dusk' },
  { g: '#efc678', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
  { g: '#c4dc9c', m: ['#fff3d0', '#b98a4a'], mood: 'golden' },
];
const KIND = ST.map(() => 'plain');
const FAR = '#6a7aa0';
const hazeFor = { night: '#1a2358', dusk: '#4a4a86', golden: '#f0c690', day: '#e8d9b0' };
const moodOf = (n) => {
  if (n === 'day') return 'day';
  const m = MOODS[n];
  return { ...m, post: { ...m.post, haze: hazeFor[n], hazeAmount: n === 'golden' ? 0.25 : 0.5 } };
};

const H = createHarness({ ground: FAR, stock: '#f7f0e2', autoOpen: false, roam: true, crossTurn: 40, bounds: { x0: -100, x1: 100, z0: -122, z1: 122 },
  view: { pitch: 47, dist: 40, target: [ST[0][0], 1.5, ST[0][1]] }, light: { leak: '#4a3a78' }, flapVoicing: null });
let rnd = P2.rng(4040);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const HS = ST.map(() => []);
let cur = 0;
const add = (h, d = 0, front = false) => { HS[cur].push({ h, d, front }); return h; };   // front: it opens from the viewer's side, so it never passes through the card behind it
const popup = (pts, paint, o = {}) => add(H.popup(pts, paint, { ...o, yaw: o.yaw ?? (o.cross === true ? 0.45 : 0), x: ST[cur][0] + (o.x || 0), z: ST[cur][1] + (o.z || 0) }), o.delay || 0, !!o.front);

// ---- printed ground: one torn sheet per station + its own marks + a river / path / rug / tiles where the story needs it ----
const band = (g, X, Z, ppu, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w * ppu; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, z], k) => (k ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
const rectG = (g, X, Z, ppu, x, z, w, h, col) => { g.fillStyle = col; g.fillRect(X(x), Z(z), w * ppu, h * ppu); };
H.printGround(({ g, X, Z, rnd: r, ppu, torn }) => {
  [40, 27].forEach((R0, pass) => ST.forEach(([sx, sz], i) => {
    const W = WORLD[i], blob = [];
    if (pass === 0) { for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, rr = R0 + Math.sin(a * 3 + i) * 2.4; blob.push([sx + Math.cos(a) * rr, sz + Math.sin(a) * rr]); } torn(blob, shade(W.g, 0.04), 'rgba(250,240,220,0.35)'); return; }
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, rr = R0 + Math.sin(a * 3 + i) * 2.4 + Math.sin(a * 7 + i * 2) * 1.0; blob.push([sx + Math.cos(a) * rr, sz + Math.sin(a) * rr]); }
    torn(blob, W.g, 'rgba(250,240,220,0.45)');
    for (let k = 0; k < 140; k++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 30, x = X(sx + Math.cos(a) * d), z = Z(sz + Math.sin(a) * d), rad = (2 + r() * 6) * ppu;
      const col = r() < 0.5 ? shade(W.g, 0.1) : shade(W.g, -0.1), gr = g.createRadialGradient(x, z, 0, x, z, rad);
      gr.addColorStop(0, P2.rgba(col, 0.32)); gr.addColorStop(0.8, P2.rgba(col, 0.2)); gr.addColorStop(1, P2.rgba(col, 0));
      g.fillStyle = gr; g.fillRect(x - rad, z - rad, rad * 2, rad * 2);
    }
    const kind = KIND[i];
    if (kind === 'cross') { const p1 = Array.from({ length: 16 }, (_, k) => [sx - 30 + k * 4, sz + 4 + Math.sin(k * 0.5) * 2.5]), p2 = Array.from({ length: 14 }, (_, k) => [sx + Math.sin(k * 0.6) * 2 - 1, sz + 30 - k * 4.2]);
      for (const p of [p1, p2]) { band(g, X, Z, ppu, p, 6.2, '#9c8456'); band(g, X, Z, ppu, p, 5, '#e6cf98'); } }
    if (kind === 'path') { const p = Array.from({ length: 16 }, (_, k) => [sx + Math.sin(k * 0.45) * 4 - 1, sz + 30 - k * 4]); band(g, X, Z, ppu, p, 6.4, '#9c6a4a'); band(g, X, Z, ppu, p, 5, '#efcf9e'); }
    if (kind === 'rug') { rectG(g, X, Z, ppu, sx - 7, sz - 4, 14, 16, '#7a2f3f'); rectG(g, X, Z, ppu, sx - 6, sz - 3, 12, 14, '#a84a4a'); rectG(g, X, Z, ppu, sx - 4.5, sz - 1.5, 9, 11, '#d9a35a'); rectG(g, X, Z, ppu, sx - 3.5, sz - 0.5, 7, 9, '#a84a4a'); }
    if (kind === 'wall') for (let k = 0; k < 9; k++) for (let j = 0; j < 9; j++) if ((k + j) % 2 === 0) rectG(g, X, Z, ppu, sx - 13 + k * 3, sz - 12 + j * 3, 3, 3, 'rgba(255,248,220,0.18)');
    if (kind === 'sea') for (let k = 0; k < 11; k++) { const z0 = sz - 26 + k * 5.4, pts = Array.from({ length: 22 }, (_, j) => [sx - 32 + j * 3, z0 + Math.sin(j * 0.9 + k) * 1.1]); band(g, X, Z, ppu, pts, 3.6, k % 2 ? '#3f7fb8' : '#5a9fd0'); band(g, X, Z, ppu, pts.map(([x, z]) => [x, z - 0.9]), 0.7, 'rgba(240,248,255,0.65)'); }
    for (let k = 0; k < 420; k++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 29, x = X(sx + Math.cos(a) * d), z = Z(sz + Math.sin(a) * d), s = (0.12 + r() * 0.22) * ppu;
      g.fillStyle = P2.rgba(W.m[k % 2], 0.5 + r() * 0.3);
      if (WORLD[i].spark) { g.beginPath(); g.moveTo(x, z - s * 1.6); g.lineTo(x + s * 0.4, z - s * 0.4); g.lineTo(x + s * 1.6, z); g.lineTo(x + s * 0.4, z + s * 0.4); g.lineTo(x, z + s * 1.6); g.lineTo(x - s * 0.4, z + s * 0.4); g.lineTo(x - s * 1.6, z); g.lineTo(x - s * 0.4, z - s * 0.4); g.closePath(); g.fill(); }
      else if (WORLD[i].rip) { g.beginPath(); g.ellipse(x, z, s * 2.2, s * 0.5, 0, 0, 7); g.fill(); }
      else { g.beginPath(); g.ellipse(x, z, s, s * 0.7, r() * 3, 0, 7); g.fill(); }
    }
  }));
}, { ppu: 12 });

// ---- 3. pieces ------------------------------------------------------------------------------------------------------
const petals = (g, ink, cx, cy, len, wid, col, col2, n = 5, spread = 1.0) => {            // a lily bloom: n almond petals fanned upward
  for (let k = 0; k < n; k++) {
    const a = (k / (n - 1) - 0.5) * 2 * spread * (n > 1 ? 1 : 0);
    g.save(); g.translate(cx, cy); g.rotate(-a); g.fillStyle = ink(k % 2 ? col2 : col); D.ell(g, 0, len * 0.5, wid, len * 0.5); g.restore();
  }
  g.fillStyle = ink(col); D.ell(g, 0, cy + len * 0.12, wid * 0.8, len * 0.3);
};
const lilyPiece = (h = 3, c = {}) => P2.drawnPiece((g, ink) => {
  const pc = c.petal || C.cream, pc2 = c.petal2 || C.creamD, ce = c.centre || C.gold;
  g.fillStyle = ink(C.sage); D.rect(g, -0.05 * h, 0, 0.1 * h, 0.55 * h, 0.03 * h);
  g.save(); g.translate(0, 0.14 * h); g.rotate(-0.8); g.fillStyle = ink(C.sageD); D.ell(g, 0, 0.14 * h, 0.07 * h, 0.15 * h); g.restore();
  g.save(); g.translate(0, 0.2 * h); g.rotate(0.8); g.fillStyle = ink(C.sage); D.ell(g, 0, 0.14 * h, 0.07 * h, 0.15 * h); g.restore();
  petals(g, ink, 0, 0.5 * h, 0.5 * h, 0.1 * h, pc, pc2, 5, 1.0);
  g.fillStyle = ink(ce, 'print'); D.ell(g, 0, 0.62 * h, 0.04 * h, 0.04 * h); D.ell(g, -0.07 * h, 0.66 * h, 0.025 * h, 0.025 * h); D.ell(g, 0.07 * h, 0.66 * h, 0.025 * h, 0.025 * h);
}, { w: 1.3 * h, h: 1.08 * h });
const budPiece = (h = 2.4) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.sage); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.6 * h, 0.03 * h);
  g.fillStyle = ink(C.creamD); D.ell(g, 0, 0.78 * h, 0.15 * h, 0.26 * h);
  g.fillStyle = ink(C.cream); D.ell(g, 0.03 * h, 0.8 * h, 0.1 * h, 0.22 * h);
  g.fillStyle = ink(C.sageD); D.poly(g, [[-0.14 * h, 0.58 * h], [0, 0.7 * h], [0.14 * h, 0.58 * h], [0.0, 0.5 * h]]);
}, { w: 0.5 * h, h: 1.08 * h });
const starPiece = (h = 2.4, col = C.gold) => P2.drawnPiece((g, ink) => {
  const s = h * 0.3, cy = h * 0.68, pts = [];
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? s * 0.38 : s; pts.push([Math.sin(a) * r, cy + Math.cos(a) * r]); }
  g.fillStyle = ink(P2.shade(col, -0.2)); D.rect(g, -0.035 * h, 0, 0.07 * h, cy, 0.02 * h);
  g.fillStyle = ink(P2.shade(col, -0.12)); D.poly(g, pts);
  g.fillStyle = ink(col); D.poly(g, pts.map(([x, y]) => [x * 0.72, cy + (y - cy) * 0.72]));
  g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0, cy, s * 0.12, s * 0.12);
}, { w: h * 0.7, h });
const crescentPts = (R) => {
  const c1 = [0, R], c2 = [R * 0.46, R * 1.08], r2 = R * 0.86, out = [], inn = [];
  for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, p = [c1[0] + Math.cos(a) * R, c1[1] + Math.sin(a) * R]; if (Math.hypot(p[0] - c2[0], p[1] - c2[1]) > r2) out.push([a, p]); }
  for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, p = [c2[0] + Math.cos(a) * r2, c2[1] + Math.sin(a) * r2]; if (Math.hypot(p[0] - c1[0], p[1] - c1[1]) < R) inn.push([a, p]); }
  return { out, inn };
};
const moonPiece = (R = 3) => {
  const { out, inn } = crescentPts(R);
  // order the outer arc (contiguous cyclic run) then the inner arc back
  let start = 0; for (let k = 0; k < out.length; k++) if (((out[k][0] - out[(k + out.length - 1) % out.length][0]) + 7) % 7 > 0.2) start = k;
  const o = out.slice(start).concat(out.slice(0, start)).map((q) => q[1]);
  const ia = inn.slice().sort((a, b) => a[0] - b[0]); let s2 = 0; for (let k = 0; k < ia.length; k++) if (ia[k][0] - ia[(k + ia.length - 1) % ia.length][0] > 0.2) s2 = k;
  const iv = ia.slice(s2).concat(ia.slice(0, s2)).map((q) => q[1]).reverse();
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.creamD); D.rect(g, -0.35 * R, 0, 0.7 * R, 0.5 * R, 0.1 * R);
    g.fillStyle = ink(C.cream); g.beginPath(); o.concat(iv).forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  }, { w: 2.2 * R, h: 2 * R });
};
const tuftPiece = (w = 2.4, col = C.sageD) => [P2.shape.mound(rnd, { w, h: w * 0.6, lobes: 7, depth: 0.4 }), (P) => { P.gradient(shade(col, 0.1), shade(col, -0.12), 0.4); P.marks('tick', { color: shade(col, -0.4), alpha: 0.5, size: 0.1 }); P.marks('dot', { color: shade(col, 0.4), alpha: 0.4, size: 0.04, density: 0.4 }); P.innerShade(shade(col, -0.6), { alpha: 0.35, blurPx: 6 }); }];
const bushPiece = (w = 4, col = C.sage, bloom = C.cream) => [P2.shape.mound(rnd, { w, h: w * 0.62, lobes: 8, depth: 0.2 }), (P) => {
  P.gradient(shade(col, 0.1), shade(col, -0.14), 0.4);
  P.layer((g) => { g.beginPath(); g.ellipse(P.box.x0 + P.box.w * 0.55, P.box.y0 + P.box.h * 0.3, P.box.w * 0.34, P.box.h * 0.26, 0, 0, 7); g.fill(); }, shade(col, 0.12), { rim: 0.8 });
  P.marks('scallop', { color: shade(col, -0.35), alpha: 0.5, size: 0.1 }); P.marks('dot', { color: bloom, alpha: 0.85, size: 0.05, density: 0.5 }); P.innerShade(shade(col, -0.6), { alpha: 0.4, blurPx: 7 }); }];
const rockPiece = (w = 3, col = C.sandD) => [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), rnd), (P) => { P.gradient(shade(col, 0.12), shade(col, -0.14), 0.4); P.marks('tick', { color: shade(col, -0.4), alpha: 0.4, size: 0.06, angle: 0.9 }); P.innerShade(shade(col, -0.6), { alpha: 0.4, blurPx: 7 }); }];
const archPts = (w, h, n = 20) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h - w / 2]]; for (let k = 1; k < n; k++) { const a = k / n * Math.PI; p.push([Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2]); } p.push([-w / 2, h - w / 2]); return p; };
const flat = (col, o = {}) => (P) => { P.gradient(shade(col, 0.1), shade(col, -0.12), 0.5); P.felt(0.6); if (o.mark) P.marks(o.mark, { color: shade(col, -0.4), alpha: 0.4, size: o.size || 0.07 }); P.innerShade(shade(col, -0.6), { alpha: 0.32, blurPx: 9 }); };
// Scheherazade New keeps the harakat close to their own letters, so two lines never share marks
const arabic = (txt, size, col, y = 0.5) => (P) => { const { box } = P; P.draw((g) => { g.save(); g.translate((box.x0 + box.x1) / 2, box.y0 + box.h * y); g.scale(size / 200, -size / 200); g.font = '200px Schehera'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }); };
const latin = (txt, size, col, y = 0.5, weight = 700) => (P) => { const { box } = P; P.draw((g) => { g.save(); g.translate((box.x0 + box.x1) / 2, box.y0 + box.h * y); g.scale(1, -1); g.font = `${weight} ${size}px 'DejaVu Sans', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }); };
// a veiled figure seen from behind, no face: hijab, shoulders, a long gown with a hem band
const figurePiece = (h = 3.6, c = {}) => P2.drawnPiece((g, ink) => {
  const gown = c.gown || C.plum, veil = c.veil || shade(gown, 0.12), trim = c.trim || C.gold;
  g.fillStyle = ink(shade(gown, -0.18)); D.poly(g, [[-0.3 * h, 0], [0.3 * h, 0], [0.2 * h, 0.55 * h], [-0.2 * h, 0.55 * h]]);
  g.fillStyle = ink(gown); D.poly(g, [[-0.27 * h, 0], [0.27 * h, 0], [0.17 * h, 0.55 * h], [-0.17 * h, 0.55 * h]]);
  g.fillStyle = ink(trim); D.rect(g, -0.28 * h, 0.02 * h, 0.56 * h, 0.05 * h, 0.01 * h);
  g.fillStyle = ink(veil); D.ell(g, 0, 0.62 * h, 0.2 * h, 0.14 * h); D.ell(g, 0, 0.8 * h, 0.14 * h, 0.17 * h);
  g.fillStyle = ink(shade(veil, -0.15)); D.poly(g, [[0, 0.52 * h], [0.17 * h, 0.62 * h], [0.08 * h, 0.44 * h]]);
  g.fillStyle = ink(shade(veil, 0.1), 'print'); D.ell(g, -0.02 * h, 0.86 * h, 0.07 * h, 0.07 * h);
}, { w: 0.8 * h, h: 1.02 * h });
const palmPiece = (h = 9) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.05 * h, 0], [0.05 * h, 0], [0.035 * h, 0.78 * h], [-0.02 * h, 0.78 * h]]);
  g.fillStyle = ink(shade(C.wood, -0.2), 'print'); for (let k = 1; k < 7; k++) D.rect(g, -0.05 * h + k * 0.003 * h, k * 0.1 * h, 0.1 * h, 0.012 * h);
  for (let k = 0; k < 7; k++) { const a = -1.5 + k * 0.5; g.save(); g.translate(0.01 * h, 0.78 * h); g.rotate(-a); g.fillStyle = ink(k % 2 ? C.sage : C.sageD); D.ell(g, 0, 0.17 * h, 0.07 * h, 0.2 * h); g.restore(); }
  g.fillStyle = ink(C.gold); D.ell(g, 0.03 * h, 0.76 * h, 0.04 * h, 0.04 * h); D.ell(g, -0.01 * h, 0.74 * h, 0.035 * h, 0.035 * h);
}, { w: 1.15 * h, h: 1.25 * h });
const lanternPiece = (h = 3.2) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.goldD); D.rect(g, -0.06 * h, 0.7 * h, 0.12 * h, 0.3 * h); D.poly(g, [[-0.22 * h, 0.7 * h], [0.22 * h, 0.7 * h], [0.14 * h, 0.8 * h], [-0.14 * h, 0.8 * h]]);
  g.fillStyle = ink(C.terraD); D.poly(g, [[-0.24 * h, 0.1 * h], [0.24 * h, 0.1 * h], [0.22 * h, 0.7 * h], [-0.22 * h, 0.7 * h]]);
  g.fillStyle = ink('#ffd37a', 'print'); D.ell(g, 0, 0.4 * h, 0.12 * h, 0.2 * h);
  g.fillStyle = ink(C.goldD); D.rect(g, -0.26 * h, 0.04 * h, 0.52 * h, 0.07 * h);
}, { w: 0.7 * h, h });
const cradlePiece = (h = 3) => P2.drawnPiece((g, ink) => {          // a hooded cradle on rockers, swaddled in cloth (a symbol of protection)
  g.fillStyle = ink(C.wood); D.ell(g, 0, 0.07 * h, 0.58 * h, 0.07 * h);
  g.fillStyle = ink(shade(C.wood, -0.15)); D.poly(g, [[-0.5 * h, 0.1 * h], [0.5 * h, 0.1 * h], [0.46 * h, 0.4 * h], [-0.46 * h, 0.4 * h]]);
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.44 * h, 0.12 * h], [0.44 * h, 0.12 * h], [0.4 * h, 0.38 * h], [-0.4 * h, 0.38 * h]]);
  g.fillStyle = ink(C.terraD); g.beginPath(); g.moveTo(-0.5 * h, 0.4 * h); g.bezierCurveTo(-0.5 * h, 0.95 * h, -0.02 * h, 0.95 * h, -0.02 * h, 0.4 * h); g.closePath(); g.fill();
  g.fillStyle = ink(C.terra); g.beginPath(); g.moveTo(-0.44 * h, 0.4 * h); g.bezierCurveTo(-0.44 * h, 0.86 * h, -0.08 * h, 0.86 * h, -0.08 * h, 0.4 * h); g.closePath(); g.fill();
  g.fillStyle = ink(C.cream); D.ell(g, 0.2 * h, 0.5 * h, 0.3 * h, 0.2 * h);
  g.fillStyle = ink(C.rose); D.ell(g, 0.24 * h, 0.55 * h, 0.2 * h, 0.12 * h);
  g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.44 * h, 0.2 * h, 0.88 * h, 0.04 * h); D.ell(g, -0.26 * h, 0.55 * h, 0.04 * h, 0.04 * h);
}, { w: 1.3 * h, h: 1.0 * h });
const jarPiece = (h = 2.4) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.terraD); D.ell(g, 0, 0.4 * h, 0.3 * h, 0.4 * h); D.rect(g, -0.12 * h, 0.7 * h, 0.24 * h, 0.28 * h);
  g.fillStyle = ink(C.terra); D.ell(g, -0.04 * h, 0.44 * h, 0.22 * h, 0.32 * h);
  g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.28 * h, 0.4 * h, 0.56 * h, 0.05 * h);
}, { w: 0.8 * h, h });
const beamPiece = (h = 14, w = 3.6, col = C.gold) => [[[-w * 0.08, 0], [w * 0.08, 0], [w * 0.5, h], [-w * 0.5, h]], (P) => { P.gradient('#fffdf2', '#fff3cf', 0); P.felt(0.4); P.marks('hatch', { color: '#ffe9a8', alpha: 0.25, size: 0.1, angle: 1.5 }); }];
const cloudPts = (w, h) => { const p = [[-w / 2, 0], [w / 2, 0]]; const n = 5; for (let k = 0; k <= n * 6; k++) { const a = k / (n * 6) * Math.PI, bump = Math.abs(Math.sin(a * n)) * 0.22 + 0.78; p.push([Math.cos(a) * w / 2 * bump, Math.sin(a) * h * bump]); } return p; };
const bookPiece = (w = 7, h = 5) => [P2.shape.rect(w, h), (P) => {
  P.gradient(C.cream, C.creamD, 0.2); P.felt(0.6);
  P.layer((g) => { g.fillRect(P.box.x0 + P.box.w * 0.06, P.box.y0 + P.box.h * 0.07, P.box.w * 0.88, P.box.h * 0.86); }, '#fff5da', { rim: 0.6 });
  for (let k = 0; k < 7; k++) P.draw((g) => { g.fillStyle = P2.rgba(k % 3 === 2 ? C.terra : C.ink, 0.55); g.fillRect(P.box.x0 + P.box.w * 0.14, P.box.y0 + P.box.h * (0.18 + k * 0.1), P.box.w * (k % 3 === 2 ? 0.3 : 0.68), P.box.h * 0.03); });
  P.innerShade('#3a2010', { alpha: 0.3, blurPx: 8 }); }];

// station dressing: scatter small pieces on the sheet around the centre, never on top of keepouts
const keep = [];
const free = (x, z, m = 0) => keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const reserve = (x, z, r) => keep.push([ST[cur][0] + x, ST[cur][1] + z, r]);
function scatter(n, mk, { rx = 15, rz = 20, cx = 0, cz = 0, min = 3, o = {} } = {}) {
  let placed = 0;
  for (let tries = 0; placed < n && tries < n * 20; tries++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * d, z = cz + Math.sin(a) * rz * d;
    if (!free(ST[cur][0] + x, ST[cur][1] + z, 0.8)) continue;
    const m = mk(); popup(m[0], m[1], { x, z, ...o, sway: o.sway ?? 0 }); placed++;
  }
}
const fill = (cols, extra = {}) => {                                  // generic mixed small pieces: tufts, stars, buds, rocks
  const c = cols || {};
  scatter(c.tufts ?? 10, () => tuftPiece(between(2.2, 3.4), c.tuft || C.sageD), { o: { sway: 0.6 } });
  scatter(c.bushes ?? 4, () => bushPiece(between(3.4, 5), c.bush || C.sage, c.bloom || C.cream));
  scatter(c.rocks ?? 3, () => rockPiece(between(2.4, 4), c.rock || C.sandD));
  scatter(c.stars ?? 0, () => starPiece(between(1.8, 3.2), pick([C.gold, C.cream])));
  scatter(c.buds ?? 0, () => budPiece(between(1.8, 2.8)));
  scatter(c.lilies ?? 0, () => lilyPiece(between(2.2, 3.4)), { o: { sway: 0.7 } });
  Object.assign(extra);
};

// ---- 4. the thirteen stations ---------------------------------------------------------------------------------------
const book = (x, z, w = 8, h = 5.2, angle = 130, yaw) => popup(...bookPiece(w, h), { x, z, cross: 'quarter', angle, yaw });
const arch = (x, z, w, h, col, o = {}) => popup(archPts(w, h), flat(col, { mark: o.mark, size: o.size }), { x, z, yaw: o.yaw ?? 0, ...(o.pp || {}) });
const nested = (x, z, w, h, cols, step = 0.6, paintLast = null) => {          // stepped arch relief: each layer a little nearer
  const layers = cols.map((c, k) => ({ pts: archPts(w - k * 1.1, h - k * 1.0), paint: k === cols.length - 1 && paintLast ? paintLast : flat(c, { mark: k === 0 ? 'brick' : null, size: 0.09 }), d: k * step }));
  return H.stack(ST[cur][0] + x, ST[cur][1] + z, layers, { yaw: 0 }).map((h2) => add(h2));
};


// ---- new pieces for part 2 -------------------------------------------------------------------------------------------
const olivePiece = (h = 7) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.05 * h, 0], [0.06 * h, 0], [0.04 * h, 0.45 * h], [-0.03 * h, 0.5 * h]]);
  g.fillStyle = ink(shade(C.wood, -0.2)); D.poly(g, [[-0.02 * h, 0.3 * h], [-0.16 * h, 0.5 * h], [-0.12 * h, 0.52 * h], [0, 0.38 * h]]);
  for (const [x, y, rw, rh, col] of [[-0.2, 0.62, 0.26, 0.17, C.oliveD], [0.2, 0.64, 0.26, 0.17, C.olive], [0, 0.8, 0.3, 0.19, C.oliveD], [-0.05, 0.7, 0.28, 0.16, '#9db07a']]) { g.fillStyle = ink(col); D.ell(g, x * h, y * h, rw * h, rh * h); }
  g.fillStyle = ink(C.plum, 'print'); for (const [x, y] of [[-0.2, 0.58], [0.15, 0.7], [0.02, 0.82], [0.25, 0.6], [-0.12, 0.75]]) D.ell(g, x * h, y * h, 0.025 * h, 0.032 * h);
}, { w: 1.1 * h, h: 1.1 * h });
const datePalm = (h = 10) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.05 * h, 0], [0.05 * h, 0], [0.035 * h, 0.78 * h], [-0.02 * h, 0.78 * h]]);
  g.fillStyle = ink(shade(C.wood, -0.2), 'print'); for (let k = 1; k < 7; k++) D.rect(g, -0.05 * h + k * 0.003 * h, k * 0.1 * h, 0.1 * h, 0.012 * h);
  for (let k = 0; k < 7; k++) { const a = -1.5 + k * 0.5; g.save(); g.translate(0.01 * h, 0.78 * h); g.rotate(-a); g.fillStyle = ink(k % 2 ? C.sage : C.sageD); D.ell(g, 0, 0.17 * h, 0.07 * h, 0.2 * h); g.restore(); }
  for (const [x, col] of [[-0.09, C.terraD], [0.0, C.terra], [0.09, C.terraD]]) { g.fillStyle = ink(C.wood); D.rect(g, (x - 0.008) * h, 0.6 * h, 0.016 * h, 0.16 * h); for (let k = 0; k < 4; k++) { g.fillStyle = ink(col); D.ell(g, (x + (k % 2 ? 0.02 : -0.02)) * h, (0.6 - k * 0.025) * h, 0.022 * h, 0.03 * h); } }
}, { w: 1.15 * h, h: 1.25 * h });
const dovePiece = (h = 3.2) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.goldD); D.rect(g, -0.02 * h, 0, 0.04 * h, 0.42 * h, 0.01 * h);
  g.fillStyle = ink(shade(C.dove, -0.16)); D.poly(g, [[-0.3 * h, 0.5 * h], [-0.62 * h, 0.62 * h], [-0.58 * h, 0.42 * h], [-0.3 * h, 0.4 * h]]);
  g.fillStyle = ink(C.dove); D.ell(g, 0, 0.52 * h, 0.34 * h, 0.15 * h); D.ell(g, 0.3 * h, 0.64 * h, 0.1 * h, 0.1 * h);
  g.fillStyle = ink(C.terra); D.poly(g, [[0.38 * h, 0.66 * h], [0.5 * h, 0.62 * h], [0.38 * h, 0.6 * h]]);
  g.fillStyle = ink(shade(C.dove, -0.1)); D.poly(g, [[-0.12 * h, 0.55 * h], [0.18 * h, 0.55 * h], [0.04 * h, 1.0 * h], [-0.24 * h, 0.9 * h]]);
  g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.33 * h, 0.67 * h, 0.014 * h, 0.014 * h);
}, { w: 1.4 * h, h: 1.05 * h });
const ridgePts = (w, h, seed = 0) => { const p = [[-w / 2, 0]]; const n = 9; for (let k = 0; k <= n; k++) p.push([-w / 2 + k * w / n, h * (k === 0 || k === n ? 0.3 : 0.45 + 0.5 * Math.abs(Math.sin(k * 1.9 + seed)))]); p.push([w / 2, 0]); return p; };
const rectPts = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
const starPts = (R, k = 0.82, n = 8) => { const p = []; for (let j = 0; j < n * 2; j++) { const a = j * Math.PI / n, r = j % 2 ? R * k : R; p.push([Math.sin(a) * r, R + Math.cos(a) * r]); } return p; };
const pillarPiece = (h = 11, glyph = null, col = C.cream) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(shade(col, -0.16)); D.rect(g, -0.2 * h, 0, 0.4 * h, 0.06 * h, 0.01 * h);
  g.fillStyle = ink(col); D.rect(g, -0.15 * h, 0.05 * h, 0.3 * h, 0.78 * h, 0.01 * h);
  g.fillStyle = ink(shade(col, -0.1), 'print'); for (const x of [-0.07, 0, 0.07]) D.rect(g, (x - 0.004) * h, 0.08 * h, 0.008 * h, 0.72 * h);
  g.fillStyle = ink(C.gold); D.rect(g, -0.2 * h, 0.82 * h, 0.4 * h, 0.06 * h, 0.01 * h); D.poly(g, [[-0.2 * h, 0.88 * h], [0.2 * h, 0.88 * h], [0.26 * h, 1.0 * h], [-0.26 * h, 1.0 * h]]);
  if (glyph === 'crescent') { g.fillStyle = ink(C.goldD, 'print'); D.ell(g, 0, 0.5 * h, 0.1 * h, 0.1 * h); g.fillStyle = ink(col); D.ell(g, 0.04 * h, 0.52 * h, 0.085 * h, 0.085 * h); g.fillStyle = ink(C.goldD, 'print'); D.ell(g, 0.09 * h, 0.55 * h, 0.018 * h, 0.018 * h); }
  if (glyph === 'drop') { g.fillStyle = ink('#4a9bc0', 'print'); g.beginPath(); g.moveTo(0, 0.62 * h); g.bezierCurveTo(0.1 * h, 0.5 * h, 0.1 * h, 0.4 * h, 0, 0.4 * h); g.bezierCurveTo(-0.1 * h, 0.4 * h, -0.1 * h, 0.5 * h, 0, 0.62 * h); g.fill(); }
  if (glyph === 'beads') for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.fillStyle = ink(k % 3 ? C.terra : C.goldD, 'print'); D.ell(g, Math.sin(a) * 0.085 * h, 0.5 * h + Math.cos(a) * 0.085 * h, 0.022 * h, 0.022 * h); }
}, { w: 0.6 * h, h });
const sujudPiece = (h = 4.4, c = {}) => P2.drawnPiece((g, ink) => {
  const gown = c.gown || C.plum, veil = c.veil || shade(gown, 0.14), trim = c.trim || C.gold;
  g.fillStyle = ink(shade(gown, -0.18)); D.poly(g, [[-0.5 * h, 0], [0.5 * h, 0], [0.5 * h, 0.18 * h], [0.36 * h, 0.4 * h], [0.1 * h, 0.46 * h], [-0.18 * h, 0.3 * h], [-0.4 * h, 0.14 * h], [-0.5 * h, 0.1 * h]]);
  g.fillStyle = ink(gown); D.poly(g, [[-0.46 * h, 0.01 * h], [0.47 * h, 0.01 * h], [0.46 * h, 0.17 * h], [0.34 * h, 0.36 * h], [0.1 * h, 0.41 * h], [-0.16 * h, 0.27 * h], [-0.38 * h, 0.12 * h], [-0.46 * h, 0.09 * h]]);
  g.fillStyle = ink(veil); D.ell(g, -0.4 * h, 0.15 * h, 0.1 * h, 0.1 * h); D.poly(g, [[-0.3 * h, 0.28 * h], [0.05 * h, 0.44 * h], [0.2 * h, 0.3 * h], [-0.1 * h, 0.18 * h]]);
  g.fillStyle = ink(trim); D.rect(g, 0.3 * h, 0.02 * h, 0.18 * h, 0.04 * h, 0.01 * h);
}, { w: 1.15 * h, h: 0.52 * h });
const rukukPiece = (h = 4.6, c = {}) => P2.drawnPiece((g, ink) => {
  const gown = c.gown || C.teal, veil = c.veil || shade(gown, 0.14), trim = c.trim || C.gold;
  g.fillStyle = ink(shade(gown, -0.18)); D.poly(g, [[0.12 * h, 0], [0.46 * h, 0], [0.4 * h, 0.55 * h], [0.16 * h, 0.55 * h]]);
  g.fillStyle = ink(gown); D.poly(g, [[0.15 * h, 0], [0.43 * h, 0], [0.38 * h, 0.52 * h], [0.18 * h, 0.52 * h]]);
  g.fillStyle = ink(trim); D.rect(g, 0.13 * h, 0.02 * h, 0.32 * h, 0.04 * h, 0.01 * h);
  g.fillStyle = ink(veil); D.poly(g, [[0.4 * h, 0.52 * h], [0.4 * h, 0.76 * h], [0, 0.72 * h], [-0.4 * h, 0.62 * h], [-0.4 * h, 0.44 * h], [0, 0.48 * h]]);
  g.fillStyle = ink(shade(veil, -0.15)); D.ell(g, -0.4 * h, 0.5 * h, 0.1 * h, 0.1 * h);
  g.fillStyle = ink(shade(gown, -0.1)); D.poly(g, [[-0.28 * h, 0.5 * h], [-0.2 * h, 0.5 * h], [-0.12 * h, 0.12 * h], [-0.22 * h, 0.1 * h]]);
}, { w: 1.1 * h, h: 0.8 * h });
const rehalPiece = (h = 9) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.34 * h, 0], [-0.24 * h, 0], [0.34 * h, 0.62 * h], [0.24 * h, 0.62 * h]]);
  g.fillStyle = ink(shade(C.wood, -0.15)); D.poly(g, [[0.34 * h, 0], [0.24 * h, 0], [-0.34 * h, 0.62 * h], [-0.24 * h, 0.62 * h]]);
  g.fillStyle = ink(C.terraD); D.poly(g, [[-0.5 * h, 0.6 * h], [0.5 * h, 0.6 * h], [0.5 * h, 0.67 * h], [-0.5 * h, 0.67 * h]]);
  g.fillStyle = ink(C.cream); D.poly(g, [[-0.48 * h, 0.65 * h], [-0.02 * h, 0.65 * h], [-0.02 * h, 1.02 * h], [-0.46 * h, 0.98 * h]]); D.poly(g, [[0.02 * h, 0.65 * h], [0.48 * h, 0.65 * h], [0.46 * h, 0.98 * h], [0.02 * h, 1.02 * h]]);
  g.fillStyle = ink(C.ink, 'print'); for (let k = 0; k < 6; k++) { D.rect(g, -0.42 * h, (0.72 + k * 0.045) * h, 0.34 * h, 0.012 * h); D.rect(g, 0.08 * h, (0.72 + k * 0.045) * h, 0.34 * h, 0.012 * h); }
  g.fillStyle = ink(C.gold, 'print'); D.ell(g, -0.24 * h, 0.9 * h, 0.05 * h, 0.05 * h); D.ell(g, 0.26 * h, 0.9 * h, 0.05 * h, 0.05 * h);
}, { w: 1.1 * h, h: 1.06 * h });
const bannerPts = (w, h) => [[-w / 2, 0], [0, h * 0.16], [w / 2, 0], [w / 2, h], [-w / 2, h]];
const sunPiece = (R = 5.5) => { const pts = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = k % 2 ? R * 0.78 : R * 1.02; pts.push([Math.sin(a) * r, R * 1.1 + Math.cos(a) * r]); } return [pts, (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2, cy = box.y0 + box.h / 2;
  P.gradient('#f6c555', '#e9a935', 0.3); P.felt(0.5);
  P.layer((g) => { g.beginPath(); g.arc(cx, cy, box.w * 0.34, 0, 7); g.fill(); }, '#fadb7c', { rim: 0.8 });
  P.layer((g) => { g.beginPath(); g.arc(cx, cy, box.w * 0.22, 0, 7); g.fill(); }, '#fff0b8', { rim: 0.8 });
  P.innerShade('#a8601a', { alpha: 0.3, blurPx: 10 }); }]; };
const row = (n, x0, x1, z, mk, jitter = 0.3) => { for (let k = 0; k < n; k++) { const m = mk(k); popup(...m, { x: x0 + (n > 1 ? k * (x1 - x0) / (n - 1) : 0) + between(-jitter, jitter), z: z + between(-jitter, jitter), sway: 0.3 }); } };
const GOWNS = [[C.plum, C.gold], [C.teal, C.cream], [C.rose, C.gold], [C.terra, C.cream], [C.sage, C.gold], ['#4f6db0', C.cream], [C.roseD, C.cream]];
const gownAt = (k) => GOWNS[k % GOWNS.length];


// ---- new pieces for part 3 ------------------------------------------------------------------------------------------
const discPts = (R, n = 32) => Array.from({ length: n }, (_, k) => [Math.sin(k / n * 6.2832) * R, R + Math.cos(k / n * 6.2832) * R]);
const signpostPiece = (h = 10) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.04 * h, 0, 0.08 * h, 0.96 * h, 0.01 * h);
  for (const [y, dir, col] of [[0.84, 1, C.terra], [0.64, -1, C.teal], [0.44, 1, C.gold]]) {
    const L = (x) => dir * x * h;
    g.fillStyle = ink(shade(col, -0.22)); D.poly(g, [[L(-0.04), (y - 0.08) * h], [L(0.42), (y - 0.08) * h], [L(0.54), y * h], [L(0.42), (y + 0.08) * h], [L(-0.04), (y + 0.08) * h]]);
    g.fillStyle = ink(col); D.poly(g, [[L(0), (y - 0.06) * h], [L(0.41), (y - 0.06) * h], [L(0.49), y * h], [L(0.41), (y + 0.06) * h], [L(0), (y + 0.06) * h]]);
  }
}, { w: 1.2 * h, h });
const hedgePts = (w, h) => { const p = [[-w / 2, 0], [w / 2, 0]]; const n = 8; for (let k = 0; k <= n; k++) p.push([w / 2 - k * w / n, h * (0.86 + 0.14 * Math.sin(k * 2.1))]); return p; };
const iconPlaque = (col, icon) => (P) => {
  flat(col, { mark: 'brick', size: 0.09 })(P); const { box } = P, cx = (box.x0 + box.x1) / 2, cy = box.y0 + box.h * 0.5;
  P.draw((g) => {
    if (icon === 'crescent') { g.fillStyle = C.gold; g.beginPath(); g.arc(cx, cy, 2.2, 0, 7); g.fill(); g.fillStyle = shade(col, -0.05); g.beginPath(); g.arc(cx + 0.9, cy + 0.5, 1.85, 0, 7); g.fill(); g.fillStyle = C.gold; g.beginPath(); g.arc(cx + 1.9, cy + 1.1, 0.35, 0, 7); g.fill(); }
    if (icon === 'coins') for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? C.gold : C.goldD; g.beginPath(); g.ellipse(cx, cy - 1.3 + k * 1.1, 2.1, 0.7, 0, 0, 7); g.fill(); g.fillStyle = C.gold; g.beginPath(); g.ellipse(cx, cy - 1.0 + k * 1.1, 2.1, 0.7, 0, 0, 7); g.fill(); }
    if (icon === 'scroll') { g.fillStyle = C.cream; g.fillRect(cx - 2, cy - 1.9, 4, 3.8); g.fillStyle = C.goldD; g.fillRect(cx - 2.4, cy - 2.2, 4.8, 0.6); g.fillRect(cx - 2.4, cy + 1.6, 4.8, 0.6); g.fillStyle = C.ink; for (let k = 0; k < 4; k++) g.fillRect(cx - 1.5, cy - 1.1 + k * 0.7, 3 - (k === 3 ? 1.2 : 0), 0.18); }
  });
};
const parasolPiece = (h = 8) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.025 * h, 0, 0.05 * h, 0.82 * h, 0.01 * h);
  const cols = [C.terra, C.cream, C.terra, C.cream, C.terra];
  for (let k = 0; k < 5; k++) { const a0 = Math.PI * (k / 5), a1 = Math.PI * ((k + 1) / 5); g.fillStyle = ink(cols[k]); D.poly(g, [[0, 0.78 * h], [Math.cos(a0) * 0.5 * h, 0.78 * h + Math.sin(a0) * 0.2 * h], [Math.cos((a0 + a1) / 2) * 0.52 * h, 0.78 * h + Math.sin((a0 + a1) / 2) * 0.22 * h], [Math.cos(a1) * 0.5 * h, 0.78 * h + Math.sin(a1) * 0.2 * h]]); }
  g.fillStyle = ink(C.goldD); D.ell(g, 0, 0.99 * h, 0.03 * h, 0.03 * h);
}, { w: 1.1 * h, h });
const butterflyPiece = (h = 2.4) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.goldD); D.rect(g, -0.015 * h, 0, 0.03 * h, 0.4 * h, 0.01 * h);
  for (const s of [-1, 1]) { g.fillStyle = ink(s < 0 ? C.rose : C.roseD); D.ell(g, s * 0.22 * h, 0.62 * h, 0.2 * h, 0.17 * h); g.fillStyle = ink(s < 0 ? C.plum : C.terra); D.ell(g, s * 0.17 * h, 0.46 * h, 0.12 * h, 0.1 * h); }
  g.fillStyle = ink(C.ink); D.ell(g, 0, 0.54 * h, 0.04 * h, 0.14 * h);
}, { w: 0.8 * h, h: 0.9 * h });
const rainStrip = (h = 7) => [[[0, 0], [0.55, 0], [1.6, h], [1.0, h]], flat('#a9bfe6')];
const lightningPts = (h = 12) => [[0.2 * h, h], [0.45 * h, h], [0.32 * h, 0.58 * h], [0.5 * h, 0.58 * h], [0.1 * h, 0], [0.2 * h, 0.4 * h], [0.04 * h, 0.4 * h]].map(([x, y]) => [x - 0.28 * h, y]);
const bubblePaint = (P) => {
  flat('#f1ead8')(P); const { box } = P, cx = (box.x0 + box.x1) / 2, cy = box.y0 + box.h * 0.55;
  P.draw((g) => {
    g.fillStyle = C.gold; g.beginPath(); g.arc(cx, cy, 2.6, 0, 7); g.fill(); g.fillStyle = '#f6d880'; g.beginPath(); g.arc(cx, cy, 1.8, 0, 7); g.fill();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillStyle = C.gold; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.2) * 3, cy + Math.sin(a - 0.2) * 3); g.lineTo(cx + Math.cos(a) * 4.2, cy + Math.sin(a) * 4.2); g.lineTo(cx + Math.cos(a + 0.2) * 3, cy + Math.sin(a + 0.2) * 3); g.fill(); }
    g.save(); g.translate(cx, cy); g.fillStyle = '#b8402a'; for (const r of [0.785, -0.785]) { g.save(); g.rotate(r); g.fillRect(-5.2, -0.45, 10.4, 0.9); g.restore(); } g.restore();
  });
};
const rootTree = (h = 13) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#5e402a'); D.rect(g, -0.46 * h, 0, 0.92 * h, 0.3 * h, 0.02 * h);
  g.fillStyle = ink('#7a5638'); D.rect(g, -0.44 * h, 0.2 * h, 0.88 * h, 0.08 * h, 0.01 * h);
  g.fillStyle = ink('#d9b27a'); D.poly(g, [[-0.05 * h, 0.3 * h], [0.05 * h, 0.3 * h], [0.04 * h, 0.2 * h], [0.3 * h, 0.1 * h], [0.4 * h, 0.12 * h], [0.38 * h, 0.07 * h], [0.1 * h, 0.04 * h], [0.0 * h, 0.1 * h], [-0.1 * h, 0.04 * h], [-0.38 * h, 0.07 * h], [-0.4 * h, 0.12 * h], [-0.3 * h, 0.1 * h], [-0.04 * h, 0.2 * h]]);
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.075 * h, 0.28 * h], [0.075 * h, 0.28 * h], [0.05 * h, 0.66 * h], [-0.05 * h, 0.66 * h]]);
  for (const [x, y, rw, rh, col] of [[-0.24, 0.74, 0.3, 0.17, C.sageD], [0.24, 0.76, 0.3, 0.17, C.sage], [0, 0.9, 0.34, 0.2, C.sageD], [-0.04, 0.78, 0.3, 0.16, '#9ab882']]) { g.fillStyle = ink(col); D.ell(g, x * h, y * h, rw * h, rh * h); }
}, { w: 1.0 * h, h: 1.12 * h });
const stairsPiece = (h = 14) => P2.drawnPiece((g, ink) => {
  const pts = [[-0.5 * h, 0]]; for (let k = 0; k < 6; k++) { pts.push([-0.5 * h + k * 0.12 * h, (k + 1) * 0.1 * h]); pts.push([-0.5 * h + (k + 1) * 0.12 * h, (k + 1) * 0.1 * h]); } pts.push([0.22 * h, 0]);
  g.fillStyle = ink('#8f7aa8'); D.poly(g, [[-0.5 * h, 0], [0.22 * h, 0], [0.22 * h, 0.6 * h], [-0.5 * h, 0]]);
  g.fillStyle = ink(C.cream); D.poly(g, pts.slice(0, pts.length - 1).concat([[0.22 * h, 0.6 * h], [0.22 * h, 0]]));
  g.fillStyle = ink(shade(C.cream, -0.2), 'print'); for (let k = 0; k < 6; k++) D.rect(g, (-0.5 + k * 0.12) * h, (k + 1) * 0.1 * h - 0.012 * h, 0.12 * h, 0.012 * h);
  g.fillStyle = ink(C.goldD); D.rect(g, 0.12 * h, 0.56 * h, 0.08 * h, 0.24 * h, 0.01 * h); D.poly(g, [[0.08 * h, 0.8 * h], [0.24 * h, 0.8 * h], [0.2 * h, 0.9 * h], [0.12 * h, 0.9 * h]]);
  g.fillStyle = ink('#ffd37a', 'print'); D.ell(g, 0.16 * h, 0.7 * h, 0.04 * h, 0.07 * h);
  g.fillStyle = ink(C.plum); D.poly(g, [[-0.26 * h, 0.26 * h], [-0.17 * h, 0.26 * h], [-0.19 * h, 0.44 * h], [-0.24 * h, 0.44 * h]]); g.fillStyle = ink(shade(C.plum, 0.2)); D.ell(g, -0.215 * h, 0.48 * h, 0.04 * h, 0.04 * h);
}, { w: 1.1 * h, h: 1.0 * h });
const gatePiece = (open = true, h = 13) => P2.drawnPiece((g, ink) => {
  const w = 0.7 * h;
  g.fillStyle = ink(C.sandD); D.poly(g, [[-0.5 * w, 0], [0.5 * w, 0], [0.5 * w, 0.62 * h], [0.36 * w, 0.82 * h], [0, 0.97 * h], [-0.36 * w, 0.82 * h], [-0.5 * w, 0.62 * h]]);
  g.fillStyle = ink(open ? '#ffe9a8' : '#4a3a30'); D.poly(g, [[-0.36 * w, 0.02 * h], [0.36 * w, 0.02 * h], [0.36 * w, 0.6 * h], [0.24 * w, 0.76 * h], [0, 0.88 * h], [-0.24 * w, 0.76 * h], [-0.36 * w, 0.6 * h]]);
  if (open) { g.fillStyle = ink('#fff3c8', 'print'); D.ell(g, 0, 0.45 * h, 0.2 * w, 0.28 * h); g.fillStyle = ink(C.terraD); D.poly(g, [[-0.36 * w, 0.02 * h], [-0.14 * w, 0.1 * h], [-0.14 * w, 0.6 * h], [-0.36 * w, 0.6 * h]]); D.poly(g, [[0.36 * w, 0.02 * h], [0.14 * w, 0.1 * h], [0.14 * w, 0.6 * h], [0.36 * w, 0.6 * h]]); }
  else { g.fillStyle = ink(C.terraD); D.poly(g, [[-0.36 * w, 0.02 * h], [0, 0.02 * h], [0, 0.88 * h], [-0.24 * w, 0.76 * h], [-0.36 * w, 0.6 * h]]); D.poly(g, [[0.36 * w, 0.02 * h], [0, 0.02 * h], [0, 0.88 * h], [0.24 * w, 0.76 * h], [0.36 * w, 0.6 * h]]); g.fillStyle = ink('#2f2622'); D.rect(g, -0.36 * w, 0.3 * h, 0.72 * w, 0.05 * h); D.rect(g, -0.36 * w, 0.52 * h, 0.72 * w, 0.05 * h); g.fillStyle = ink(C.goldD); D.ell(g, 0, 0.42 * h, 0.07 * w, 0.06 * h); }
}, { w: 0.78 * h, h });
const picketPts = (w, h) => { const p = [[-w / 2, 0], [w / 2, 0]]; const n = Math.round(w / 1.2); for (let k = 0; k < n; k++) { const x1 = w / 2 - k * w / n, x0 = w / 2 - (k + 1) * w / n; p.push([x1 - 0.08 * w / n, h * 0.85], [(x1 + x0) / 2, h], [x0 + 0.08 * w / n, h * 0.85]); } return p; };
const wavePts = (w, h, amp = 0.2, ph = 0, n = 14) => { const p = [[-w / 2, 0], [w / 2, 0]]; for (let k = 0; k <= n; k++) p.push([w / 2 - k * w / n, h * (1 - amp + amp * Math.sin(k * 1.3 + ph))]); return p; };
const boatPiece = (h = 4.6) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.rect(g, -0.05 * h, 0.15 * h, 0.1 * h, 0.83 * h, 0.01 * h);
  g.fillStyle = ink(C.cream); D.poly(g, [[0.04 * h, 0.28 * h], [0.46 * h, 0.28 * h], [0.04 * h, 0.96 * h]]); g.fillStyle = ink(C.creamD); D.poly(g, [[-0.04 * h, 0.34 * h], [-0.34 * h, 0.34 * h], [-0.04 * h, 0.8 * h]]);
  g.fillStyle = ink(C.terraD); D.poly(g, [[-0.5 * h, 0.2 * h], [0.5 * h, 0.2 * h], [0.36 * h, 0.02 * h], [-0.34 * h, 0.02 * h]]); g.fillStyle = ink(C.terra); D.rect(g, -0.44 * h, 0.14 * h, 0.88 * h, 0.05 * h, 0.01 * h);
}, { w: 1.1 * h, h: 1.0 * h });
const tabletPts = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.66], [0, h], [-w / 2, h * 0.66]];
const veilPts = (w, h) => { const p = []; for (let k = 0; k <= 10; k++) p.push([-w / 2 + Math.sin(k * 0.9) * 0.35, k * h / 10 * 0.9]); for (let k = 0; k <= 4; k++) p.push([-w / 2 + k * w / 4, h * (0.9 + 0.1 * Math.abs(Math.sin(k * 1.4)))]); for (let k = 10; k >= 0; k--) p.push([w / 2 + Math.sin(k * 0.9 + 1) * 0.35, k * h / 10 * 0.9]); return p; };
const candlePiece = (h = 8) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.goldD); D.rect(g, -0.2 * h, 0, 0.4 * h, 0.07 * h, 0.01 * h); D.rect(g, -0.2 * h, 0.86 * h, 0.4 * h, 0.06 * h, 0.01 * h); D.poly(g, [[-0.2 * h, 0.92 * h], [0.2 * h, 0.92 * h], [0.08 * h, 1.0 * h], [-0.08 * h, 1.0 * h]]);
  g.fillStyle = ink('#f7e2a8'); D.rect(g, -0.17 * h, 0.07 * h, 0.34 * h, 0.79 * h, 0.01 * h);
  g.fillStyle = ink(C.goldD); D.rect(g, -0.17 * h, 0.07 * h, 0.03 * h, 0.79 * h); D.rect(g, 0.14 * h, 0.07 * h, 0.03 * h, 0.79 * h);
  g.fillStyle = ink(C.cream); D.rect(g, -0.05 * h, 0.07 * h, 0.1 * h, 0.4 * h, 0.01 * h);
  g.fillStyle = ink('#ffb347', 'print'); g.beginPath(); g.moveTo(0, 0.74 * h); g.bezierCurveTo(0.09 * h, 0.62 * h, 0.08 * h, 0.52 * h, 0, 0.47 * h); g.bezierCurveTo(-0.08 * h, 0.52 * h, -0.09 * h, 0.62 * h, 0, 0.74 * h); g.fill();
  g.fillStyle = ink('#fff0b8', 'print'); D.ell(g, 0, 0.57 * h, 0.03 * h, 0.07 * h);
}, { w: 0.5 * h, h });
const swirlPts = (R = 4, turns = 1.3) => { const out = [], inn = []; const n = 28; for (let k = 0; k <= n; k++) { const t = k / n, a = t * turns * 6.2832, r = R * (0.25 + 0.75 * t), wd = R * 0.16 * Math.sin(t * Math.PI) + 0.12 * R; out.push([Math.cos(a) * (r + wd) , R + Math.sin(a) * (r + wd)]); inn.push([Math.cos(a) * (r - wd), R + Math.sin(a) * (r - wd)]); } return out.concat(inn.reverse()); };
const windPalm = (h = 13) => P2.drawnPiece((g, ink) => {
  g.save(); g.translate(-0.2 * h, 0);
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.05 * h, 0], [0.05 * h, 0], [0.26 * h, 0.55 * h], [0.38 * h, 0.76 * h], [0.28 * h, 0.8 * h], [0.14 * h, 0.58 * h]]);
  for (let k = 0; k < 7; k++) { const a = -0.3 + k * 0.38; g.save(); g.translate(0.33 * h, 0.77 * h); g.rotate(-a - 1.0); g.fillStyle = ink(k % 2 ? C.sage : C.sageD); D.ell(g, 0, 0.17 * h, 0.07 * h, 0.2 * h); g.restore(); }
  g.fillStyle = ink(C.terraD); D.ell(g, 0.3 * h, 0.7 * h, 0.03 * h, 0.04 * h); D.ell(g, 0.35 * h, 0.69 * h, 0.03 * h, 0.04 * h);
  g.restore();
}, { w: 1.3 * h, h: 1.2 * h });

// ---- the fifteen dioramas ---------------------------------------------------------------------------------------------
const stormSet = (cx, z0, w = 24, col = ['#3d4470', '#4b5384', '#5a63a0']) => H.stack(ST[cur][0] + cx, ST[cur][1] + z0, col.map((c, k) => ({ pts: cloudPts(w - k * 3.5, 10 - k * 1.1), paint: flat(c, { mark: 'hatch', size: 0.1 }), d: k * 0.9, dx: k * 1.6 })), { yaw: 0 }).forEach((h2) => add(h2));
const rain = (n, x0, x1, z, h = 7) => { for (let k = 0; k < n; k++) popup(...rainStrip(between(h * 0.8, h)), { x: x0 + k * (x1 - x0) / (n - 1) + between(-0.4, 0.4), z: z + between(-1.5, 1.5), yaw: 0, sway: 0.2 }); };


// ================================================================================================================
// part 5 kit: stage backdrops, people with an inner star, and mechanisms that MOVE (wheels, a balance, sliding cards)
// ================================================================================================================
const { THREE } = H;
const TAU = Math.PI * 2;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ramp = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const title = (txt, size, col, y = 0.5, x = 0.5) => (P) => { const { box } = P; P.draw((g) => { g.save(); g.translate(box.x0 + box.w * x, box.y0 + box.h * y); g.scale(1, -1); g.font = `800 ${size}px Baloo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, 0, size * 0.06); g.restore(); }); };
const all = (...f) => (P) => f.forEach((k) => k(P));
const ANIM = ST.map(() => []), DROPS = ST.map(() => []);
const anim = (fn) => ANIM[cur].push(fn);                                    // fn(seconds since the cut): a pure function of time
const drop = (h, t) => { DROPS[cur].push({ h, t }); return h; };            // folds the piece down again mid-shot
const card = (pts, paint, o = {}) => makeCard(pts, { paint, ...H.cardOpts(ST[cur][0], ST[cur][1]), contact: { amount: 0, height: 0.1 }, folds: [], ...o });
const group = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; };
const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
const place = (node, height, o = {}) => popup(null, null, { node, height, yaw: 0, ...o });
const centred = (pts, cy) => pts.map(([x, y]) => [x, y - cy]);
const disc = (R, n = 40) => Array.from({ length: n }, (_, k) => [Math.sin(k / n * TAU) * R, Math.cos(k / n * TAU) * R]);
const cog = (R, n = 16, k = 0.84) => { const p = []; for (let j = 0; j < n * 2; j++) { const a = j * Math.PI / n, r = j % 2 ? R * k : R; p.push([Math.sin(a) * r, Math.cos(a) * r]); } return p; };
const star5 = (R, k = 0.5) => { const p = []; for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5, r = j % 2 ? R * k : R; p.push([Math.sin(a) * r, Math.cos(a) * r]); } return p; };
const rrect = (w, h, r = 0.6, y0 = 0) => { const p = [], c = [[w / 2 - r, h - r, 0], [-w / 2 + r, h - r, 1], [-w / 2 + r, r, 2], [w / 2 - r, r, 3]]; for (const [cx, cy, q] of c) for (let k = 0; k <= 5; k++) { const a = (q + k / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r + y0]); } return p; };
const signPts = (w, h) => rrect(w, h, Math.min(w, h) * 0.16);

// the back wall of the stage: a tall printed sky with a scalloped cloud top; it hides the other dioramas behind it
const SKY = { night: ['#1c2558', '#3d4a96'], dusk: ['#574a94', '#e39a90'], golden: ['#f0b45e', '#fbe3ac'], day: ['#7cc0cf', '#dcefdc'] };
const SKYH = [];
const stage = (cols, deco = 'clouds', hills = null) => {
  const [top, bot] = cols, W = 62, HH = 27, pts = [[-W / 2, 0], [W / 2, 0]];
  for (let k = 0; k <= 48; k++) pts.push([W / 2 - k * W / 48, HH - 1.6 + 1.6 * Math.abs(Math.sin(k * Math.PI / 6))]);
  SKYH[cur] = popup(pts, (P) => {
    P.gradient(top, bot, 0.6); P.felt(0.6); const { box } = P;
    P.draw((g) => {
      if (deco === 'stars') for (let k = 0; k < 90; k++) { const x = between(-W / 2, W / 2), y = between(6, HH - 2), s = between(0.1, 0.34); g.fillStyle = k % 3 ? 'rgba(255,240,205,0.85)' : 'rgba(240,190,90,0.9)'; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? s * 0.35 : s * 1.5; g.lineTo(x + Math.sin(a) * r, y + Math.cos(a) * r); } g.fill(); }
      if (deco === 'rays') for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; g.fillStyle = 'rgba(255,248,220,0.34)'; g.beginPath(); g.moveTo(0, 9); g.lineTo(Math.cos(a) * 60, 9 + Math.sin(a) * 60); g.lineTo(Math.cos(a + 0.11) * 60, 9 + Math.sin(a + 0.11) * 60); g.fill(); }
      if (deco === 'grid') { g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 0.09; for (let x = -30; x <= 30; x += 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, HH); g.stroke(); } for (let y = 0; y < HH; y += 2) { g.beginPath(); g.moveTo(-31, y); g.lineTo(31, y); g.stroke(); } }
      if (deco === 'scales') { g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 0.13; for (let j = 0; j < 12; j++) for (let k = -14; k < 15; k++) for (const r of [1.25, 0.7]) { g.beginPath(); g.arc(k * 2.5 + (j % 2) * 1.25, j * 2.1 + 1, r, 0, Math.PI); g.stroke(); } }
    });
    P.innerShade(shade(top, -0.5), { alpha: 0.3, blurPx: 14 });
  }, { x: 0, z: -19, yaw: 0, order: -1, res: 0.8 });
  if (hills) hills.forEach((c, k) => { const w = 56, h = 7.4 - k * 2.3, p = [[-w / 2, 0], [w / 2, 0]]; for (let j = 0; j <= 30; j++) p.push([w / 2 - j * w / 30, h * (0.72 + 0.28 * Math.sin(j * 0.55 + k * 2.1 + cur))]); popup(p, flat(c, { mark: k % 2 ? 'scallop' : 'hatch', size: 0.1 }), { x: 0, z: -16.5 + k * 1.7, yaw: 0, res: 0.8 }); });
};
const cloudCard = (w, h, col, o = {}) => popup(cloudPts(w, h), flat(col), { yaw: 0, ...o });
// fluffy cloud that floats: a card centred on its own origin
const puff = (w, h, col) => { const p = []; const bumps = [[-0.32, 0, 0.2], [-0.12, 0.22, 0.26], [0.14, 0.16, 0.27], [0.34, -0.02, 0.18]]; return card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(shade(col, -0.1)); D.rect(g, -0.46 * w, 0.02 * h, 0.92 * w, 0.4 * h, 0.18 * h); g.fillStyle = ink(col); for (const [x, y, r] of bumps) D.ell(g, x * w, (0.42 + y) * h, r * w, r * w * 0.92); }, { w: 1.12 * w, h: 1.05 * h })); };

// people, seen from behind, never a face: a veiled woman, a man with a cap, an elder with a stick, children
const SKIN = '#c98f62';
const person = (h, kind = 'w', a = C.plum, b = C.gold) => P2.drawnPiece((g, ink) => {
  const d = shade(a, -0.2), l = shade(a, 0.16);
  if (kind === 'w') {
    g.fillStyle = ink(d); D.poly(g, [[-0.27 * h, 0], [0.27 * h, 0], [0.15 * h, 0.6 * h], [-0.15 * h, 0.6 * h]]);
    g.fillStyle = ink(a); D.poly(g, [[-0.22 * h, 0], [0.22 * h, 0], [0.11 * h, 0.6 * h], [-0.11 * h, 0.6 * h]]);
    g.fillStyle = ink(b); D.rect(g, -0.265 * h, 0.012 * h, 0.53 * h, 0.05 * h, 0.01 * h);
    g.fillStyle = ink(a); D.poly(g, [[-0.15 * h, 0.62 * h], [-0.09 * h, 0.66 * h], [-0.13 * h, 0.3 * h], [-0.21 * h, 0.3 * h]]); D.poly(g, [[0.15 * h, 0.62 * h], [0.09 * h, 0.66 * h], [0.13 * h, 0.3 * h], [0.21 * h, 0.3 * h]]);
    g.fillStyle = ink(shade(l, -0.08)); D.poly(g, [[-0.19 * h, 0.5 * h], [0, 0.42 * h], [0.19 * h, 0.5 * h], [0.1 * h, 0.82 * h], [-0.1 * h, 0.82 * h]]);
    g.fillStyle = ink(l); D.ell(g, 0, 0.83 * h, 0.115 * h, 0.145 * h);
    g.strokeStyle = ink(shade(l, -0.22), 'print'); g.lineWidth = 0.012 * h; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.03 * h, 0.94 * h); g.quadraticCurveTo(s * 0.1 * h, 0.78 * h, s * 0.12 * h, 0.52 * h); g.stroke(); }
  } else {
    g.fillStyle = ink('#4a4458'); D.rect(g, -0.12 * h, 0, 0.105 * h, 0.36 * h, 0.02 * h); D.rect(g, 0.015 * h, 0, 0.105 * h, 0.36 * h, 0.02 * h);
    g.fillStyle = ink(d); D.poly(g, [[-0.19 * h, 0.7 * h], [-0.11 * h, 0.74 * h], [-0.15 * h, 0.32 * h], [-0.24 * h, 0.33 * h]]); D.poly(g, [[0.19 * h, 0.7 * h], [0.11 * h, 0.74 * h], [0.15 * h, 0.32 * h], [0.24 * h, 0.33 * h]]);
    g.fillStyle = ink(a); D.poly(g, [[-0.17 * h, 0.22 * h], [0.17 * h, 0.22 * h], [0.165 * h, 0.7 * h], [0.07 * h, 0.76 * h], [-0.07 * h, 0.76 * h], [-0.165 * h, 0.7 * h]]);
    g.fillStyle = ink(b); D.rect(g, -0.17 * h, 0.225 * h, 0.34 * h, 0.035 * h);
    g.fillStyle = ink(SKIN); D.rect(g, -0.045 * h, 0.7 * h, 0.09 * h, 0.12 * h); D.ell(g, 0, 0.86 * h, 0.1 * h, 0.115 * h);
    g.fillStyle = ink(kind === 'e' ? '#e8e2d4' : '#3a2c2c'); D.ell(g, 0, 0.875 * h, 0.098 * h, 0.085 * h);
    g.fillStyle = ink(kind === 'e' ? '#f7f1e2' : '#2c2a3e'); D.rect(g, -0.1 * h, 0.9 * h, 0.2 * h, 0.085 * h, 0.025 * h);
    if (kind === 'e') { g.fillStyle = ink(C.wood); D.rect(g, 0.2 * h, 0, 0.035 * h, 0.44 * h, 0.01 * h); }
  }
}, { w: 0.62 * h, h: 1.01 * h });
const starCard = (R, col = '#f2b632') => card(star5(R), (P) => { flat(col)(P); P.draw((g) => { g.fillStyle = 'rgba(255,246,205,0.75)'; g.beginPath(); star5(R * 0.52).forEach(([x, y]) => g.lineTo(x, y)); g.fill(); }); });
// a person whose worth is a gold star on the back: the running motif of this part. The star breathes, very gently.
const soul = (h, kind, a, b, o = {}) => {
  const body = card(...person(h, kind, a, b), { folds: ['bottom'] }), s = at(starCard(h * (o.star || 0.085)), 0, h * (kind === 'w' ? 0.57 : 0.56), 0.22), n = group(body, s);
  const ph = rnd() * 6; anim((t) => { const k = 1 + 0.09 * Math.sin(t * 2.1 + ph); s.scale.set(k, k, 1); s.rotation.z = 0.12 * Math.sin(t * 0.9 + ph); });
  place(n, h, o); n.userData.star = s; n.userData.body = body; return n;
};
// a wheel of rays that turns slowly behind a hero
const rayWheel = (R, y, o = {}, cols = ['#f2b632', '#fbe6a6'], speed = 0.16, n = 14) => {
  const w1 = at(card(cog(R, n, 0.72), flat(cols[0])), 0, y, 0), w2 = at(card(cog(R * 0.8, n, 0.78), flat(cols[1])), 0, y, 0.25), post = card(rectPts(1.4, y), flat(C.goldD));
  anim((t) => { w1.rotation.z = -t * speed; w2.rotation.z = t * speed * 0.8; });
  return place(group(post, w1, w2), y + R, o);
};
const words = (w, h, col, lines, o = {}) => popup(signPts(w, h), all(flat(col, { mark: o.mark, size: 0.08 }), (P) => P.draw((g) => { const { box } = P; g.strokeStyle = o.line || 'rgba(120,70,30,0.45)'; g.lineWidth = 0.1; g.setLineDash([0.5, 0.35]); g.beginPath(); g.roundRect(box.x0 + 0.45, box.y0 + 0.45, box.w - 0.9, box.h - 0.9, 0.5); g.stroke(); g.setLineDash([]); }), ...lines.map((l) => (l[4] ? arabic(l[0], l[1], l[2], l[3]) : title(l[0], l[1], l[2], l[3])))), { yaw: 0, ...o });
const tagNode = (w, h, col, lines) => { const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.74], [w * 0.24, h], [-w * 0.24, h], [-w / 2, h * 0.74]]; return card(pts.map(([x, y]) => [x, y - h * 0.9]), all(flat(col), ...lines.map(([t, s, c, y]) => title(t, s, c, y))), { holes: [disc(0.42, 14)] }); };
// big clay jar, whole / cracked / mended with gold, drawn once with a crack function
const CRACK = [[0.02, 0.9], [-0.05, 0.74], [0.07, 0.62], [-0.02, 0.48], [0.1, 0.36], [0.03, 0.2], [0.08, 0.06]];
const CRACK2 = [[-0.05, 0.74], [-0.17, 0.66], [-0.2, 0.52], [-0.32, 0.46]], CRACK3 = [[0.07, 0.62], [0.2, 0.56], [0.25, 0.42], [0.36, 0.38]], CRACK4 = [[-0.02, 0.48], [-0.14, 0.34], [-0.12, 0.18], [-0.22, 0.1]];
const bigJar = (h, crack = null, wd = 0.02) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#9c4630'); g.beginPath(); g.moveTo(-0.17 * h, 0); g.lineTo(0.17 * h, 0); g.bezierCurveTo(0.42 * h, 0.2 * h, 0.44 * h, 0.58 * h, 0.15 * h, 0.76 * h); g.lineTo(0.15 * h, 0.86 * h); g.lineTo(-0.15 * h, 0.86 * h); g.lineTo(-0.15 * h, 0.76 * h); g.bezierCurveTo(-0.44 * h, 0.58 * h, -0.42 * h, 0.2 * h, -0.17 * h, 0); g.fill();
  g.fillStyle = ink('#d8734c'); g.beginPath(); g.moveTo(-0.14 * h, 0.03 * h); g.lineTo(0.13 * h, 0.03 * h); g.bezierCurveTo(0.36 * h, 0.22 * h, 0.38 * h, 0.55 * h, 0.12 * h, 0.75 * h); g.lineTo(-0.12 * h, 0.75 * h); g.bezierCurveTo(-0.38 * h, 0.55 * h, -0.36 * h, 0.22 * h, -0.14 * h, 0.03 * h); g.fill();
  g.fillStyle = ink('#e9a06a'); D.rect(g, -0.21 * h, 0.85 * h, 0.42 * h, 0.08 * h, 0.03 * h);
  g.fillStyle = ink('#2f8082', 'print'); D.rect(g, -0.325 * h, 0.4 * h, 0.65 * h, 0.035 * h); D.rect(g, -0.3 * h, 0.25 * h, 0.6 * h, 0.03 * h);
  g.fillStyle = ink('#f4e8c8', 'print'); for (let k = -4; k <= 4; k++) D.ell(g, k * 0.066 * h, 0.342 * h, 0.017 * h, 0.022 * h);
  if (crack) { g.strokeStyle = ink(crack, 'print'); g.lineJoin = 'round'; g.lineCap = 'round'; for (const [q, k] of [[CRACK, 1], [CRACK2, 0.75], [CRACK3, 0.75], [CRACK4, 0.75]]) { g.lineWidth = wd * k * h; g.beginPath(); q.forEach(([x, y], j) => (j ? g.lineTo(x * h, y * h) : g.moveTo(x * h, y * h))); g.stroke(); } }
}, { w: 0.92 * h, h: 0.96 * h });
const pencilNode = (L = 13) => card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f0b13a'); D.rect(g, -0.075 * L, 0.18 * L, 0.15 * L, 0.68 * L); g.fillStyle = ink('#d88a20', 'print'); D.rect(g, 0.025 * L, 0.18 * L, 0.05 * L, 0.68 * L); g.fillStyle = ink('#f3dcb0'); D.poly(g, [[-0.075 * L, 0.19 * L], [0.075 * L, 0.19 * L], [0.012 * L, 0], [-0.012 * L, 0]]); g.fillStyle = ink('#3a2c3a', 'print'); D.poly(g, [[-0.03 * L, 0.075 * L], [0.03 * L, 0.075 * L], [0.01 * L, 0], [-0.01 * L, 0]]); g.fillStyle = ink('#8fa5b0'); D.rect(g, -0.08 * L, 0.84 * L, 0.16 * L, 0.06 * L); g.fillStyle = ink('#e07a8a'); D.rect(g, -0.072 * L, 0.89 * L, 0.144 * L, 0.1 * L, 0.03 * L); }, { w: 0.2 * L, h: L }));
const mosquePiece = (h = 13, a = '#f4e8c8', b = '#2f8082') => P2.drawnPiece((g, ink) => {
  for (const s of [-1, 1]) { g.fillStyle = ink(shade(a, -0.08)); D.rect(g, s * 0.52 * h - 0.05 * h, 0, 0.1 * h, 0.74 * h); g.fillStyle = ink(shade(a, -0.2)); D.rect(g, s * 0.52 * h - 0.07 * h, 0.56 * h, 0.14 * h, 0.035 * h); g.fillStyle = ink(b); D.poly(g, [[s * 0.52 * h - 0.065 * h, 0.735 * h], [s * 0.52 * h + 0.065 * h, 0.735 * h], [s * 0.52 * h, 0.92 * h]]); }
  g.fillStyle = ink(b); g.beginPath(); g.moveTo(-0.27 * h, 0.46 * h); g.bezierCurveTo(-0.36 * h, 0.7 * h, -0.08 * h, 0.78 * h, 0, 0.93 * h); g.bezierCurveTo(0.08 * h, 0.78 * h, 0.36 * h, 0.7 * h, 0.27 * h, 0.46 * h); g.fill();
  g.fillStyle = ink(a); D.rect(g, -0.55 * h, 0, 1.1 * h, 0.4 * h); D.rect(g, -0.31 * h, 0.38 * h, 0.62 * h, 0.1 * h);
  g.fillStyle = ink('#e9b43f'); D.rect(g, -0.32 * h, 0.44 * h, 0.64 * h, 0.03 * h); D.rect(g, -0.56 * h, 0.37 * h, 1.12 * h, 0.03 * h); D.rect(g, -0.012 * h, 0.9 * h, 0.024 * h, 0.08 * h);
  g.fillStyle = ink('#ffd67a', 'print'); for (const [x, w, hh] of [[0, 0.17, 0.28], [-0.27, 0.1, 0.2], [0.27, 0.1, 0.2], [-0.42, 0.07, 0.17], [0.42, 0.07, 0.17]]) { g.beginPath(); g.moveTo((x - w / 2) * h, 0.03 * h); g.lineTo((x + w / 2) * h, 0.03 * h); g.lineTo((x + w / 2) * h, (hh - w * 0.4) * h); g.quadraticCurveTo((x + w / 2) * h, hh * h, x * h, (hh + 0.03) * h); g.quadraticCurveTo((x - w / 2) * h, hh * h, (x - w / 2) * h, (hh - w * 0.4) * h); g.fill(); }
}, { w: 1.24 * h, h });
const lifeTree = (h = 15, leaf = [C.sageD, C.sage, '#a8c47e'], fruit = C.gold) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.wood); D.poly(g, [[-0.12 * h, 0], [0.12 * h, 0], [0.055 * h, 0.16 * h], [0.05 * h, 0.5 * h], [-0.05 * h, 0.5 * h], [-0.055 * h, 0.16 * h]]); D.poly(g, [[-0.04 * h, 0.3 * h], [-0.3 * h, 0.55 * h], [-0.25 * h, 0.6 * h], [0.03 * h, 0.42 * h]]); D.poly(g, [[0.04 * h, 0.3 * h], [0.3 * h, 0.55 * h], [0.25 * h, 0.6 * h], [-0.03 * h, 0.42 * h]]);
  for (const [x, y, r, k] of [[-0.3, 0.62, 0.19, 0], [0.3, 0.62, 0.19, 0], [0, 0.78, 0.22, 0], [-0.17, 0.75, 0.18, 1], [0.18, 0.74, 0.18, 1], [0, 0.6, 0.17, 1], [-0.05, 0.86, 0.12, 2], [0.3, 0.68, 0.1, 2], [-0.32, 0.68, 0.1, 2]]) { g.fillStyle = ink(leaf[k]); D.ell(g, x * h, y * h, r * h, r * h * 0.88); }
  g.fillStyle = ink(fruit); for (const [x, y] of [[-0.35, 0.58], [-0.18, 0.69], [0.02, 0.6], [0.2, 0.68], [0.36, 0.58], [-0.06, 0.8], [0.12, 0.85], [-0.24, 0.83], [0.26, 0.78]]) D.ell(g, x * h, y * h, 0.034 * h, 0.034 * h);
}, { w: 1.02 * h, h: 1.01 * h });
const near = (list) => list.forEach(([m, x, z, o]) => popup(m[0], m[1], { x, z, yaw: 0, sway: 0.5, ...o }));
const flowers = (n, z0 = 4, z1 = 11, o = {}) => { for (let k = 0; k < n; k++) { const s = k % 2 ? 1 : -1; popup(...lilyPiece(between(2.6, 3.8), pick([{}, { petal: C.rose, petal2: C.roseD }, { petal: '#f4c26a', petal2: '#e09a3a' }])), { x: s * between(4.6, 9.5), z: between(z0, z1), sway: 0.6, ...o }); } };

// ================================================================================================================
// the nineteen dioramas
// ================================================================================================================
const S = [
  () => { // 1 "have we ever made a mistake": a sheet of paper, a toppled ink bottle, a pencil, a red cross
    stage(['#e98f6c', '#fbd9a8'], 'scales', ['#c9654a', '#e08a5e']);
    popup(rrect(12.5, 15, 0.5), all(flat('#fbf4e2'), (P) => P.draw((g) => { g.fillStyle = 'rgba(70,110,170,0.35)'; for (let k = 0; k < 7; k++) g.fillRect(-5.2, 2.2 + k * 1.75, 10.4, 0.1); g.strokeStyle = '#3a3560'; g.lineWidth = 0.32; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const x = -4.7 + j * (k === 5 ? 0.14 : 0.23), y = 11.3 - k * 1.75 + Math.sin(j * 1.25 + k) * 0.34 * (0.6 + 0.4 * Math.sin(j * 0.6 + k * 2)); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.fillStyle = '#2d2a5a'; g.beginPath(); for (let j = 0; j < 40; j++) { const a = j / 40 * TAU, r = 1.9 + 0.55 * Math.sin(a * 5) + 0.3 * Math.sin(a * 9 + 1); g.lineTo(2.4 + Math.cos(a) * r, 4.4 + Math.sin(a) * r); } g.fill(); for (const [x, y, r] of [[-0.4, 2.7, 0.35], [4.6, 7.2, 0.3], [0.1, 6.4, 0.25]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } })), { x: 0, z: -7, yaw: 0 });
    const X = group(...[0.785, -0.785].map((r, k) => { const c = card(rrect(1.7, 11, 0.6, -5.5), flat('#d6402f')); c.rotation.z = r; c.position.z = k * 0.2; return c; })); const xg = group(at(X, 0, 9, 0.7)); anim((t) => { const k = 1.7 - 0.7 * ramp(t, 1.15, 1.5); X.scale.set(k, k, 1); });
    place(xg, 13, { x: 0, z: -5.6, delay: 0.9, front: true });
    const pen = pencilNode(12); pen.rotation.z = -0.5; anim((t) => { pen.rotation.z = -0.5 + 0.05 * Math.sin(t * 2); }); place(group(at(pen, 0, 0.2, 0)), 12, { x: 4.6, z: -3.2 });
    popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#2d2a5a'); D.ell(g, 0.4, 0.55, 3.2, 0.55); g.fillStyle = ink('#4a5fae'); D.rect(g, -3.6, 0.4, 3.4, 2.5, 0.6); g.fillStyle = ink('#8ea6e0'); D.rect(g, -3.1, 1.9, 1.7, 0.5, 0.2); g.fillStyle = ink(C.wood); D.rect(g, -0.4, 0.9, 1, 1.5, 0.2); }, { w: 7.6, h: 3.1 }), { x: -3, z: 0, yaw: 0 });
    popup(...rockPiece(4, '#fbf4e2'), { x: 7, z: 5, yaw: 0 }); popup(...rockPiece(3, '#f0e2c4'), { x: -8, z: 7, yaw: 0 });
  },
  () => { // 2 "feeling we are no longer worth anything": a small figure under a rain cloud, a swinging tag that says 0
    stage(['#3f4a80', '#8f8fb8'], 'none', ['#4d5788', '#66709e']);
    const c1 = puff(15, 7, '#7d86b4'), c2 = puff(11, 5.4, '#a7aed0'), cl = group(at(c1, 0, 15.5, 0), at(c2, -4, 14, 0.6), at(card(rectPts(0.7, 15), flat('#6d77a8')), -1.6, 0, -0.4));
    const drops = []; for (let k = 0; k < 15; k++) { const d = card([[0, 0], [0.34, 0.5], [0.17, 1.3], [0, 1.7], [-0.17, 1.3], [-0.34, 0.5]], flat('#b9cdf2')); drops.push([d, (k % 8) * 1.7 - 6 + rnd() * 0.6, rnd()]); cl.add(d); }
    anim((t) => { c1.position.x = 0.7 * Math.sin(t * 0.5); c2.position.x = -4 - 0.6 * Math.sin(t * 0.6); drops.forEach(([d, x, p]) => { const u = (t * 0.55 + p) % 1; d.position.set(x, 14.2 - u * 13.4, 0.9 + p * 0.5); d.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8) + 0.001); }); });
    place(cl, 18, { x: -1, z: -6 });
    const p = soul(8.4, 'm', '#5b6fae', '#a9b6de', { x: -2.6, z: 1, star: 0.06 });
    const tag = tagNode(6.6, 9, '#f3e3bd', [['NILAI', 1.5, C.terraD, 0.62], ['0', 4.6, '#c23c2c', 0.31]]), post = card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, 2.6, 0, 0.8, 12.6, 0.2); D.rect(g, -1, 11.6, 4.4, 0.8, 0.2); D.rect(g, -0.25, 10.2, 0.5, 2); }, { w: 7.6, h: 12.8 }));
    const tg = at(tag, 0, 10.4, 0.5); anim((t) => { tg.rotation.z = 0.3 * Math.sin(t * 2.2) * Math.exp(-t * 0.16); }); place(group(post, tg), 12.6, { x: 4.6, z: -1.4, delay: 0.7, front: true });
    for (const [x, z, w] of [[-7, 5, 4.4], [3, 6, 5]]) popup(P2.shape.mound(rnd, { w, h: 0.9, lobes: 4, depth: 0.1 }), flat('#8fb0e0'), { x, z, yaw: 0 });
  },
  () => { // 3 "there is a difference between who we are ... and what we do": two tall windows, gold and blue; the second opens on "dan apa yang kita lakukan"
    stage(['#f2a65a', '#fde7bb'], 'rays', ['#d98a45', '#eeb469']);
    const win = (x, col, inner, txt, tc, d) => { nested(x, -5, 8.8, 16.4, [shade(col, -0.18), col, inner], 0.55); words(8.7, 2.8, col, [[txt, 1.24, tc, 0.5]], { x, z: -0.6, delay: d, front: true }); };
    const n0 = HS[cur].length; win(-4.7, '#f0b840', '#fff1c6', 'SIAPA KITA', '#6a3a10', 0.8);
    for (let k = 0; k < 3; k++) { HS[cur][n0 + k].d = 0; HS[cur][n0 + k].lead = HS[cur][n0]; }   // the three panels of a window rise as one piece
    const n1 = HS[cur].length; win(4.7, '#4a86b8', '#cfe4ee', 'PERILAKU KITA', '#fff6e0', 5.6); for (let k = n1; k < HS[cur].length; k++) HS[cur][k].lead = k - n1 < 3 ? HS[cur][n1] : null, HS[cur][k].d = k - n1 < 3 ? 5.35 : Math.max(HS[cur][k].d, 5.6);
    rayWheel(3.3, 10, { x: -4.7, z: -3.1, delay: 0.4, front: true }, ['#f2b632', '#fde39a'], 0.2, 12); soul(9.6, 'w', '#8a5aa6', '#f2b632', { x: -4.7, z: -2, delay: 0.5, front: true });
    const foot = (k) => card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(k % 2 ? '#2f5f8c' : '#d8734c'); D.ell(g, 0, 1.0, 0.62, 0.95); D.ell(g, 0, 2.3, 0.78, 0.85); for (let j = 0; j < 4; j++) D.ell(g, -0.6 + j * 0.4, 3.15 - Math.abs(j - 1) * 0.08, 0.23, 0.27); }, { w: 1.9, h: 3.6 }));
    const fs = [[-1.8, 1.4, 0.3], [1.1, 4.4, -0.25], [-1.3, 7.4, 0.2], [1.6, 10.2, -0.3]].map(([x, y, r], k) => { const f = at(foot(k), x, y, 0); f.rotation.z = r; anim((t) => f.scale.setScalar(0.001 + ramp(t, 6.0 + k * 0.42, 6.35 + k * 0.42))); return f; });
    place(group(...fs), 13, { x: 4.7, z: -2.9, delay: 5.6 });
    flowers(4, 6, 11);
  },
  () => { // 4 "our behaviour can go wrong": a jar wobbles on its stand, topples and cracks
    stage(['#66b2a6', '#e2efc9'], 'scales', ['#3f8f84', '#7cbd96']);
    popup(rectPts(11, 4.4), all(flat('#e6c590', { mark: 'brick', size: 0.1 }), (P) => P.draw((g) => { g.fillStyle = '#c98a22'; g.fillRect(-5.5, 3.7, 11, 0.7); })), { x: -2.4, z: -4, yaw: 0 });
    const jar = card(...bigJar(9.4)), crk = at(card(...bigJar(9.4, '#3a1a14', 0.026)), 0, 0, 0.12), pv = group(jar, crk); jar.position.x = crk.position.x = -1.6; pv.position.set(1.6, 4.4, 0.6);
    const outer = group(pv); anim((t) => { const w = 0.1 * Math.sin(t * 7) * ramp(t, 0.7, 1.7) * (1 - ramp(t, 2.0, 2.3)), f = ramp(t, 2.1, 2.75); pv.rotation.z = w - f * 1.42 + 0.06 * Math.sin((t - 2.75) * 16) * Math.exp(-(t - 2.75) * 5) * (t > 2.75 ? 1 : 0); pv.position.x = 1.6 + f * 2.3; pv.position.y = 4.4 - f * f * 2.8; crk.visible = t > 2.55; });
    place(outer, 13, { x: -3.6, z: -3.2 });
    for (const [x, z, s] of [[6.2, 1.2, 2.4], [2.2, 2.4, 1.9], [4.4, 4.6, 1.6]]) popup([[-s * 0.55, 0], [s * 0.4, 0], [s * 0.6, s * 0.38], [s * 0.12, s * 0.95], [-s * 0.12, s * 0.5], [-s * 0.5, s * 0.66]], flat('#d8734c'), { x, z, yaw: 0, delay: 2.6 });
    popup(...datePalm(12), { x: -8.6, z: -7, yaw: 0.1 }); popup(...bushPiece(5, C.sage, C.gold), { x: -6.4, z: 3 }); popup(...bushPiece(4, C.sageD, C.cream), { x: 7.4, z: -7 });
  },
  () => { // 5 "we were not created, not designed like the angels": a designer's blueprint of a human being, measured lines, tools (no angel shown)
    stage(['#1f4f86', '#3f86b8'], 'grid');
    popup(rrect(16.5, 18.5, 0.5), (P) => { P.gradient('#2d6aa6', '#1f4f86', 0.5); P.felt(0.5); P.draw((g) => { g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 0.06; for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 18.5); g.stroke(); } for (let k = 0; k < 19; k++) { g.beginPath(); g.moveTo(-8.25, k); g.lineTo(8.25, k); g.stroke(); } g.strokeStyle = 'rgba(255,252,240,0.9)'; g.lineWidth = 0.16; g.strokeRect(-7.6, 0.7, 15.2, 17.1); g.setLineDash([0.5, 0.35]); g.beginPath(); g.arc(0, 8, 5.9, 0, 7); g.stroke(); g.setLineDash([]); for (const [x1, y1, x2, y2] of [[-6.6, 2.2, -6.6, 13.6], [-3.2, 1.5, 3.2, 1.5]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); const v = x1 === x2; for (const [x, y] of [[x1, y1], [x2, y2]]) { g.beginPath(); g.moveTo(x - (v ? 0.5 : 0), y - (v ? 0 : 0.5)); g.lineTo(x + (v ? 0.5 : 0), y + (v ? 0 : 0.5)); g.stroke(); } } }); title('MANUSIA', 2.3, '#fff6dc', 0.86)(P); P.innerShade('#0f2a50', { alpha: 0.35, blurPx: 9 }); }, { x: 0, z: -7, yaw: 0 });
    const body = card(...person(11.4, 'm', '#e8dcc0', '#c9b88f')), st = at(starCard(1.15), 0, 6.4, 0.25), n = group(body, st); anim((t) => { const k = 0.001 + ramp(t, 1.7, 2.3) * (1 + 0.08 * Math.sin(t * 2.4)); st.scale.set(k, k, 1); }); place(n, 11.4, { x: 0, z: -5.6, delay: 0.5, front: true }); n.position.y = 0;
    const pen = pencilNode(11.5), pg = group(at(pen, 0, 0.3, 0)); anim((t) => { pen.rotation.z = -0.32 + 0.06 * Math.sin(t * 2.6); pen.position.x = 0.35 * Math.sin(t * 1.3); }); place(pg, 11, { x: 5.8, z: -2.6, delay: 0.9, front: true });
    popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f0b840'); D.poly(g, [[-3.6, 0], [3.6, 0], [-3.6, 7.6]]); g.fillStyle = ink('#c98a22', 'print'); for (let k = 0; k < 11; k++) D.rect(g, -3 + k * 0.55, 0, 0.1, k % 2 ? 0.5 : 0.85); g.fillStyle = ink('#c98a22', 'print'); D.poly(g, [[-2.6, 1.6], [-0.3, 1.6], [-2.6, 4.2]]); }, { w: 7.4, h: 7.8 }), { x: -5.2, z: -1.6, yaw: 0, delay: 3.8, front: true });
    popup(rectPts(12, 1.5), all(flat('#f3dcb0'), (P) => P.draw((g) => { g.fillStyle = '#6a4a2a'; for (let k = 0; k < 24; k++) g.fillRect(-5.8 + k * 0.5, k % 4 ? 1.0 : 0.75, 0.09, 0.8); })), { x: 1.5, z: 2.6, yaw: 0, delay: 4.1 });
  },
  () => { // 6 "but a mistake does not erase our dignity": dark clouds slide off a turning golden sun
    stage(['#4f8fc0', '#f6dfae'], 'rays', ['#5d9a78', '#8fbf7e']);
    rayWheel(7.4, 11.5, { x: 0, z: -9 }, ['#f0a92c', '#fbd564'], 0.14, 16);
    popup(...sunPiece(0.01 + 4.2), { x: 0, z: -30, delay: 9 });
    const mk = (x0, x1, y, w, h, col, zz, d) => { const c = puff(w, h, col), n = group(card(rectPts(0.9, y + 1), flat('#6f7aa0')), c); n.children[0].position.z = -0.3; anim((t) => { const u = ramp(t, 2.9, 5.6); n.position.x = x0 + (x1 - x0) * u + 0.25 * Math.sin(t * 0.8 + d); c.position.y = y + 0.2 * Math.sin(t * 1.1 + d); }); place(group(n), y + h, { x: 0, z: zz, order: -d * 10 }); };
    mk(-1.8, -9.5, 8.6, 13, 7, '#7480a8', -6.6, 0.1); mk(3.2, 10, 11, 12, 6.4, '#8d98bd', -5.4, 0.25); mk(0.6, -8, 4.4, 10, 5, '#a9b2d0', -4.2, 0.4);
    const p = soul(7.4, 'w', '#c25a7a', '#f7dfa0', { x: 0, z: -2 });
    for (const [x, z] of [[-7, 3], [7, 2.6], [-4.6, 7], [5, 7.4]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7, delay: 3.6 });
    popup(...bushPiece(5, C.sage, C.cream), { x: -8.6, z: -2 }); popup(...bushPiece(5, C.sageD, C.gold), { x: 8.8, z: -2.4 });
  },
  () => { // 7 "we often assume that behaviour...": a cracked mirror; what the figure sees is a dim, broken shape
    stage(['#6a3f78', '#c98aa6'], 'scales', ['#7f4c88', '#a2689a']);
    popup(archPts(12.6, 18), all(flat('#d99a2e', { mark: 'scale', size: 0.1 }), (P) => P.draw((g) => { g.strokeStyle = '#8a5a14'; g.lineWidth = 0.18; g.beginPath(); g.moveTo(-5.6, 0.6); g.lineTo(-5.6, 11.7); g.arc(0, 11.7, 5.6, Math.PI, 0, true); g.lineTo(5.6, 0.6); g.stroke(); })), { x: 0, z: -7, yaw: 0 });
    popup(archPts(10.2, 16), (P) => { P.gradient('#b9cfe0', '#7f98bd', 0.5); P.felt(0.4); P.draw((g) => { g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(-4.6, 5); g.lineTo(-1, 14.6); g.lineTo(0.8, 14.8); g.lineTo(-4.6, 1); g.fill(); g.fillStyle = 'rgba(52,54,96,0.8)'; for (const [dx, y0, y1] of [[-0.5, 1, 5.2], [0.7, 5.2, 8.8], [-0.3, 8.8, 14]]) { g.save(); g.beginPath(); g.rect(-5, y0, 10, y1 - y0); g.clip(); g.beginPath(); g.moveTo(-2.6 + dx, 0); g.lineTo(2.6 + dx, 0); g.lineTo(1.7 + dx, 6.8); g.lineTo(-1.7 + dx, 6.8); g.fill(); g.beginPath(); g.ellipse(dx, 9.4, 1.35, 1.8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(dx, 7.2, 2.1, 1.5, 0, 0, 7); g.fill(); g.restore(); } g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 0.13; g.lineJoin = 'round'; const c = [1.2, 9]; for (const r of [[[2.6, 11], [2.2, 13], [3.4, 14.4]], [[3.2, 8.4], [5.1, 7]], [[-1, 8.2], [-3, 9], [-5.1, 7.8]], [[0.4, 6], [1.4, 3.6], [0.2, 0]], [[-0.6, 11], [-2.8, 12.6], [-3.4, 15]]]) { g.beginPath(); g.moveTo(...c); r.forEach((q) => g.lineTo(...q)); g.stroke(); } g.beginPath(); g.moveTo(2.6, 11); g.lineTo(3.2, 8.4); g.lineTo(0.4, 6); g.lineTo(-1, 8.2); g.lineTo(-0.6, 11); g.closePath(); g.stroke(); }); P.innerShade('#2a3560', { alpha: 0.4, blurPx: 10 }); }, { x: 0, z: -6.2, yaw: 0, order: -5 });
    soul(9, 'w', '#e0a03c', '#fff0c8', { x: 1.4, z: -2, delay: 0.3, star: 0.1, front: true });
    popup(...lanternPiece(4.6), { x: -6.6, z: -1.6 }); popup(...lanternPiece(4.6), { x: 7, z: -1.6 }); H.lamp(ST[cur][0] - 7.4, 3, ST[cur][1] - 1, 0.7);
    popup(...budPiece(3.6), { x: -5, z: 5 }); popup(...budPiece(3), { x: 6, z: 6 });
  },
  () => { // 8 "...decides our worth": a balance: heavy deeds on one side, a star on the other; the beam tips
    stage(['#2f8082', '#bfe0c8'], 'scales', ['#2a6a6e', '#58a08e']);
    popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c98a22'); D.poly(g, [[-3.6, 0], [3.6, 0], [2.6, 1.3], [-2.6, 1.3]]); D.rect(g, -0.55, 1, 1.1, 13.4, 0.3); g.fillStyle = ink('#f2b632'); D.ell(g, 0, 14.3, 1.2, 1.2); D.rect(g, -1.1, 6.4, 2.2, 0.8, 0.3); }, { w: 7.6, h: 15.8 }), { x: 0, z: -5, yaw: 0 });
    const beam = card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e9b43f'); D.rect(g, -5.4, 0.35, 10.8, 0.9, 0.4); D.ell(g, 0, 0.8, 1, 0.8); D.ell(g, -5.4, 0.8, 0.6, 0.6); D.ell(g, 5.4, 0.8, 0.6, 0.6); }, { w: 12.4, h: 1.7 })); beam.position.y = -0.8;
    const panPts = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c98a22'); D.poly(g, [[-0.2, 7.2], [0.2, 7.2], [2.9, 1.6], [2.4, 1.6]]); D.poly(g, [[-0.2, 7.2], [0.2, 7.2], [-2.4, 1.6], [-2.9, 1.6]]); g.fillStyle = ink('#f2b632'); g.beginPath(); g.moveTo(-3.3, 1.8); g.lineTo(3.3, 1.8); g.bezierCurveTo(2.6, 0, -2.6, 0, -3.3, 1.8); g.fill(); }, { w: 6.8, h: 7.4 });
    const pan = () => at(card(...panPts), 0, -7.2, 0); const L = group(pan()), R = group(pan());
    const box = (w, h, col, txt, x, y, s) => { const c = card(rrect(w, h, 0.25), all(flat(col, { mark: 'brick', size: 0.08 }), title(txt, s, '#fff6e0', 0.5))); return at(c, x, y, 0.5); };
    const b1 = box(4.6, 1.9, '#9c4630', 'SALAH', 0, -5.4, 1.25), b2 = box(3.7, 1.8, '#6d4d8c', 'GAGAL', 0.2, -3.5, 1.05); L.add(b1, b2); const st = at(starCard(1.75), 0, -3.7, 0.5); R.add(st);
    const bg = group(beam, L, R); bg.position.set(0, 14.3, 0.7);
    anim((t) => { b2.scale.setScalar(0.001 + ramp(t, 1.6, 1.9)); const a = 0.05 * Math.sin(t * 1.5) + 0.27 * ramp(t, 1.7, 2.7) + 0.05 * Math.sin((t - 2.7) * 5) * Math.exp(-Math.max(0, t - 2.7) * 1.6) * ramp(t, 2.5, 2.8); bg.rotation.z = a; for (const [q, s] of [[L, -1], [R, 1]]) { q.position.set(s * 5.4, 0, 0.2); q.rotation.z = -a + 0.03 * Math.sin(t * 2 + s); } st.rotation.z = 0.15 * Math.sin(t * 1.4); });
    place(group(bg), 16, { x: 0, z: -5, order: -5 });
    soul(6.4, 'm', '#e0705a', '#fbe0b0', { x: 0, z: -0.4 }); popup(...bushPiece(4.6, C.sage, C.gold), { x: -7.6, z: 4 }); popup(...bushPiece(4.4, C.sageD, C.cream), { x: 7.6, z: 4.6 });
  },
  () => { // 9 "a mistaken belief": the "0" tag again; a round red stamp lands on it and the tag folds down
    stage(['#e9b85a', '#fdeec4'], 'rays', ['#d79a3c', '#efc06a']);
    const tg = tagNode(12, 15, '#f3e3bd', [['NILAI DIRI', 1.7, C.terraD, 0.77], ['= PERILAKU', 1.6, C.terraD, 0.63]]); const h1 = place(group(at(tg, 0, 13.5, 0)), 15, { x: 0, z: -6 });
    const sp = card(cog(4.4, 20, 0.93), all(flat('#c7382a'), (P) => P.draw((g) => { g.strokeStyle = '#fff0dc'; g.lineWidth = 0.28; g.beginPath(); g.arc(0, 0, 3.6, 0, 7); g.stroke(); }), title('KELIRU', 1.95, '#fff4e2', 0.5))); sp.rotation.z = 0.2;
    anim((t) => { const k = 1.55 - 0.55 * ramp(t, 1.0, 1.3) + 0.04 * Math.sin((t - 1.3) * 18) * Math.exp(-Math.max(0, t - 1.3) * 7) * (t > 1.3 ? 1 : 0); sp.scale.set(k, k, 1); });
    place(group(at(sp, 1.6, 3.9, 0)), 13, { x: 0, z: -4.6, delay: 0.7, front: true });
    for (const [x, z] of [[-7.4, -2], [7.4, -2.6]]) popup(...bushPiece(5, C.sage, C.gold), { x, z }); flowers(4, 3, 9);
  },
  () => { // 10 "did God not say in the Quran, Al-Isra verse 70": a night mosque, an open mushaf, lanterns, the verse's name
    stage(['#1b2456', '#4450a0'], 'stars', ['#2b3674', '#3a4790']);
    place(group(at(card([...Array.from({ length: 31 }, (_, k) => { const a = 0.9 + k / 30 * 4.48; return [Math.cos(a) * 2.5, Math.sin(a) * 2.5]; }), ...Array.from({ length: 29 }, (_, k) => { const a = 5.0 - (k + 1) / 30 * 3.72; return [0.95 + Math.cos(a) * 2.04, Math.sin(a) * 2.04]; })], flat('#f4dc9a')), -4.4, 15.2, 0)), 20, { x: 0, z: -18.4 }); popup(...mosquePiece(13.4), { x: 0, z: -11, yaw: 0 }); H.lamp(ST[cur][0], 4, ST[cur][1] - 8, 1.2, 14);
    popup(...rehalPiece(7), { x: 0, z: -5, yaw: 0 });
    words(13.5, 4, '#f4e2b4', [['QS. AL-ISRA : 70', 1.85, '#1f5a60', 0.5]], { x: 0, z: -2.8, delay: 3.9, front: true });
    for (const [x, z, d] of [[-6.4, -5.4, 0.4], [6.4, -5.4, 0.6]]) { popup(...lanternPiece(4.6), { x, z, delay: d }); H.lamp(ST[cur][0] + x, 2.6, ST[cur][1] + z + 0.8, 0.6); }
    for (const [x, z] of [[-4.4, 7], [4.6, 7.4]]) popup(...starPiece(2.8), { x, z, sway: 0.5, delay: 2.4 });
  },
  () => { // 11 the verse, on a great turning rosette
    stage(['#14494e', '#2f8082'], 'stars');
    const r1 = card(cog(10.2, 12, 0.86), flat('#c98a22', { mark: 'scale', size: 0.1 })), r2 = at(card(cog(9, 12, 0.88), flat('#f2d88e')), 0, 0, 0.3), r3 = at(card(cog(8.1, 24, 0.94), all(flat('#1f5a60'), (P) => P.draw((g) => { g.strokeStyle = 'rgba(242,182,50,0.85)'; g.lineWidth = 0.13; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; g.beginPath(); g.arc(Math.cos(a) * 6.6, Math.sin(a) * 6.6, 1.15, 0, 7); g.stroke(); } }))), 0, 0, 0.6), face = at(card(disc(6.1), all(flat('#fbf0d2'), (P) => P.draw((g) => { g.strokeStyle = '#c98a22'; g.lineWidth = 0.16; g.beginPath(); g.arc(0, 0, 5.6, 0, 7); g.stroke(); }), arabic('وَلَقَدْ كَرَّمْنَا', 2.6, '#1f5a60', 0.68), arabic('بَنِي آدَمَ', 2.9, '#a84a1e', 0.33))), 0, 0, 0.95);
    anim((t) => { r1.rotation.z = t * 0.09; r2.rotation.z = -t * 0.12; r3.rotation.z = t * 0.07; });
    place(group(at(group(r1, r2, r3, face), 0, 11, 0)), 20, { x: 0, z: -6 });
    for (const x of [-7.6, 7.6]) popup(...lanternPiece(5), { x, z: 0.5, delay: 0.5 }); H.lamp(ST[cur][0], 5, ST[cur][1] + 2, 1.2, 16);
    for (const [x, z] of [[-4, 5], [4, 5], [0, 7.5]]) popup(...lilyPiece(3.8, { petal: '#fbe6a6', petal2: '#e9b43f' }), { x, z, sway: 0.6, delay: 1.2 });
  },
  () => { // 12 "truly We have honoured the children of Adam": all kinds of people, each with the same star
    stage(['#f3a35c', '#fdeac0'], 'rays', ['#7fae72', '#a6c884']);
    for (const [R, col, z] of [[14, '#d8573e', -13.6], [12.2, '#f0b840', -13], [10.4, '#58a08e', -12.4], [8.6, '#4a78b8', -11.8]]) popup(Array.from({ length: 62 }, (_, k) => { const o = k < 31, a = (o ? 1 - k / 30 : (k - 31) / 30) * Math.PI, r = o ? R : R - 1.9; return [Math.cos(a) * r, Math.sin(a) * r]; }), flat(col), { x: 0, z, yaw: 0 });
    const crowd = [[-6.9, -5, 8.6, 'e', '#7a9a6a', '#f4e8c8'], [-2.4, -6, 9.6, 'm', '#3f7fb0', '#f4e2b4'], [2.3, -6, 9.3, 'w', '#c2577c', '#fbe0b0'], [6.9, -5, 8.6, 'w', '#6d4d8c', '#f2b632'], [-4.7, -1, 6, 'w', '#f0a63c', '#fff0c8'], [0, -0.6, 5.2, 'm', '#d8573e', '#fbe0b0'], [4.7, -1, 6.2, 'm', '#2f8082', '#f4e2b4']];
    crowd.forEach(([x, z, h, k, a, b], j) => soul(h, k, a, b, { x, z, delay: (j < 4 ? 0.3 : 0.1) + j * 0.22, star: 0.095, front: j > 3 }));
    flowers(6, 3.5, 9, { delay: 1.8 });
  },
  () => { // 13 "look at the verse; God does not say...": a magnifying glass slides across the open page
    stage(['#3b6fa8', '#cfe3ea'], 'scales', ['#4f86b4', '#86b2cc']);
    popup(rrect(16, 15.4, 0.5), all(flat('#fbf2da'), (P) => P.draw((g) => { g.strokeStyle = '#c98a22'; g.lineWidth = 0.22; g.strokeRect(-7.4, 0.7, 14.8, 14); g.lineWidth = 0.09; g.strokeRect(-6.95, 1.15, 13.9, 13.1); }), arabic('وَلَقَدْ كَرَّمْنَا', 3.75, '#1f5a60', 0.70), arabic('بَنِي آدَمَ', 3.9, '#1f5a60', 0.30)), { x: 0, z: -7, yaw: 0 });
    const ring = card(disc(3.9), all(flat('#c98a22'), (P) => P.draw((g) => { g.strokeStyle = '#fbe6a6'; g.lineWidth = 0.18; g.beginPath(); g.arc(0, 0, 3.55, 0, 7); g.stroke(); })), { holes: [disc(3.1)] }), hd = card(rrect(1.4, 6.4, 0.5, -10), flat('#9c4630')); hd.rotation.z = 0.5; const m = group(hd, at(ring, 0, 0, 0.15));
    anim((t) => { const u = ramp(t, 0.9, 4.2); m.position.set(4.6 - 9.0 * u + 0.2 * Math.sin(t * 1.3), 10.2 + 0.7 * Math.sin(u * Math.PI) - 0.1, 0); }); place(group(m), 14, { x: 0, z: -5.4, delay: 0.45, front: true });
    popup(...rehalPiece(5), { x: -6.8, z: 1.4, yaw: 0 }); popup(...lanternPiece(4), { x: 7.2, z: 1 }); popup(...tuftPiece(3, C.tealD), { x: 0, z: 6 });
  },
  () => { // 14 "'is' and 'will' honour, but God says": SEDANG and AKAN stand up, then fold away; one arch stays waiting
    stage(['#8a5aa6', '#f0b7a0'], 'rays', ['#a06a9c', '#c98aa0']);
    const post = (x, z, txt, col, d) => { const n = group(card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -0.5, 0, 1, 6.2, 0.2); g.fillStyle = ink('#7a4a28'); D.rect(g, -1.6, 0, 3.2, 0.8, 0.3); }, { w: 3.6, h: 6.4 })), at(card(signPts(8, 4.6), all(flat(col), title(txt, 1.95, '#fff6e0', 0.5))), 0, 5.4, 0.3)); return place(n, 10, { x, z, delay: d, front: true }); };
    drop(post(-4.15, -5, 'SEDANG', '#4a78b8', 0.3), 2.3); drop(post(4.15, -5, 'AKAN', '#58a08e', 0.75), 2.5);
    for (const [x, d] of [[-4.15, 0.3], [4.15, 1.0]]) { const X = group(...[0.785, -0.785].map((r, k) => { const c = card(rrect(1.1, 7.4, 0.4, -3.7), flat('#d6402f')); c.rotation.z = r; c.position.z = k * 0.16; return c; })); drop(place(group(at(X, 0, 7.8, 0)), 11, { x, z: -4.1, delay: 1.35 + d * 0.3, front: true }), x < 0 ? 2.25 : 2.45); }
    popup(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c98a22'); D.poly(g, [[-5, 0], [5, 0], [4.2, 1.6], [-4.2, 1.6]]); D.poly(g, [[-3.6, 1.4], [3.6, 1.4], [3, 2.8], [-3, 2.8]]); }, { w: 10.4, h: 3 }), { x: 0, z: -8.6, yaw: 0, delay: 2.4 });
    rayWheel(5.6, 9.6, { x: 0, z: -9.6, delay: 2.55 }, ['#f0a92c', '#fde39a'], 0.3, 16);
    flowers(4, 4, 9);
  },
  () => { // 15 "We HAVE honoured": TELAH, the medal; two people below it
    stage(['#c7472f', '#f6b25a'], 'rays', ['#a83a2c', '#d8663c']);
    const m1 = card(cog(8.4, 18, 0.86), flat('#f0a92c')), m2 = at(card(disc(6.7), all(flat('#fbe6a6'), (P) => P.draw((g) => { g.strokeStyle = '#c98a22'; g.lineWidth = 0.24; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.stroke(); }), title('TELAH', 3.5, '#a83a1c', 0.56), title('DIMULIAKAN', 1.45, '#7a4a18', 0.34))), 0, 0, 0.35), rb = (s) => { const c = card([[-1.5, 0], [0, 1.3], [1.5, 0], [1.5, 9], [-1.5, 9]], flat(s < 0 ? '#2f8082' : '#3f9a92')); c.position.set(s * 3, -13.4, -0.3); c.rotation.z = s * 0.2; return c; };
    anim((t) => { m1.rotation.z = -t * 0.22; const k = 1 + 0.02 * Math.sin(t * 2.2); m2.scale.set(k, k, 1); }); place(group(at(group(rb(-1), rb(1), m1, m2), 0, 12.4, 0)), 20, { x: 0, z: -7.5 });
    soul(7.4, 'm', '#2f6aa0', '#f4e2b4', { x: -5.6, z: 0.6, delay: 0.9, star: 0.1 }); soul(7.2, 'w', '#6d4d8c', '#f2b632', { x: 5.6, z: 0.6, delay: 1.1, star: 0.1 }); soul(4.6, 'm', '#58a08e', '#fbe0b0', { x: 0, z: 0.8, delay: 1.4, star: 0.11 });
    for (const [x, z] of [[-3.4, 7], [3.6, 7.2]]) popup(...lilyPiece(3.4), { x, z, sway: 0.6, delay: 1.9 });
  },
  () => { // 16 "from the very beginning we are noble beings": a seedling, then the whole tree with golden fruit
    stage(['#79bfc4', '#f4efc4'], 'rays', ['#5f9e6c', '#8cc07a']);
    const sprout = card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a5638'); D.ell(g, 0, 0.7, 3, 0.95); g.fillStyle = ink(C.sageD); D.rect(g, -0.35, 1, 0.7, 4.2, 0.2); g.fillStyle = ink('#8fc06a'); D.ell(g, -1.7, 5, 2, 0.95, -0.5); D.ell(g, 1.7, 5.5, 2, 0.95, 0.5); }, { w: 8, h: 7.4 })); anim((t) => { const k = 1 - ramp(t, 2.45, 2.85); sprout.scale.setScalar(Math.max(0.001, k)); sprout.visible = k > 0.01; }); place(group(sprout), 7, { x: 0, z: -6 });
    popup(...lifeTree(18), { x: 0, z: -6.6, yaw: 0, delay: 2.6 });
    soul(6.4, 'w', '#c2577c', '#fbe0b0', { x: -5, z: -1.8, delay: 3.4 }); soul(6.7, 'm', '#3f7fb0', '#f4e2b4', { x: 5, z: -1.8, delay: 3.6 });
    for (const [x, z] of [[-3, 5], [3.4, 5.4], [-7, 6], [7.4, 6]]) popup(...lilyPiece(between(3, 3.8), pick([{}, { petal: C.rose, petal2: C.roseD }])), { x, z, sway: 0.7, delay: 4 });
    for (const x of [-8.6, 8.6]) popup(...dovePiece(3), { x, z: -3, sway: 0.4, delay: 3.8 });
  },
  () => { // 17 "when we make a mistake": the cracked jar again, its pieces on the ground, the figure beside it
    stage(['#4a4f86', '#c79ab0'], 'none', ['#565b92', '#7a74a4']);
    const j = card(...bigJar(11.5, '#33140f', 0.028)); const g0 = group(j); anim((t) => { j.rotation.z = 0.07 + 0.012 * Math.sin(t * 1.7); }); place(g0, 11, { x: -2.2, z: -4.6 });
    for (const [x, z, s] of [[2.6, 0.6, 2.8], [-6.6, 1.2, 2.2], [0.2, 3.4, 1.9], [-3.6, 4.6, 1.5]]) popup([[-s * 0.55, 0], [s * 0.4, 0], [s * 0.6, s * 0.38], [s * 0.12, s * 0.95], [-s * 0.12, s * 0.5], [-s * 0.5, s * 0.66]], flat('#d8734c'), { x, z, yaw: 0, delay: 0.3 });
    soul(8.4, 'm', '#5b7fae', '#cfdcf0', { x: 5.6, z: -1.6, delay: 0.35, star: 0.095 });
    cloudCard(12, 4.6, '#8f90b8', { x: -7, z: -12.6 }); cloudCard(10, 3.8, '#a9a6c8', { x: 8, z: -11.8 });
  },
  () => { // 18 "it is the behaviour that gets mended": gold runs into the cracks, a brush, a pot of gold
    stage(['#e0a03c', '#fdf0c8'], 'rays', ['#c9872e', '#e6ae54']);
    popup(rectPts(12, 3), flat('#a86c3e', { mark: 'hatch', size: 0.1 }), { x: 0, z: -4.6, yaw: 0 });
    const a = card(...bigJar(13, '#33140f', 0.026)), b = at(card(...bigJar(13, '#ffd34a', 0.04)), 0, 0, 0.14), wipe = group(at(group(a, b), 0, 3, 0.3)); anim((t) => { b.visible = t > 0.75; const k = 1 + 0.03 * Math.sin((t - 0.75) * 9) * Math.exp(-Math.max(0, t - 0.75) * 3) * (t > 0.75 ? 1 : 0); wipe.children[0].scale.set(k, k, 1); }); place(wipe, 15, { x: 0, z: -4.6, order: -4 });
    const br = card(...P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a4a2a'); D.rect(g, -0.45, 3.4, 0.9, 7.6, 0.4); g.fillStyle = ink('#8fa5b0'); D.rect(g, -0.75, 2.6, 1.5, 1.3, 0.2); g.fillStyle = ink('#f2b632'); D.poly(g, [[-0.8, 2.8], [0.8, 2.8], [0.5, 0.8], [0, 0], [-0.5, 0.8]]); }, { w: 2, h: 11.2 })); anim((t) => { br.rotation.z = -0.75 + 0.16 * Math.sin(t * 5); br.position.set(2.5 + 0.5 * Math.sin(t * 2.5), 9.2 - t * 0.9, 1.2); }); place(group(br), 14, { x: 0, z: -4, order: -5 });
    popup(...jarPiece(3.4), { x: -5.6, z: -0.6 }); flowers(2, 3, 7);
  },
  () => { // 19 "not belittling ourselves as human beings": the figure stands tall on a hill at sunrise, star bright, doves and flowers
    stage(['#f0955a', '#fdeec0'], 'rays');
    rayWheel(9.6, 13, { x: 0, z: -14 }, ['#f0a92c', '#fde08a'], 0.12, 20);
    [[34, 6.4, '#7fb07a', -11], [28, 4.6, '#94c284', -8.8], [22, 3.0, '#aed094', -6.6]].forEach(([w, h, c, z]) => popup(Array.from({ length: 33 }, (_, k) => { const a = k / 32 * Math.PI; return [Math.cos(a) * w / 2, Math.sin(a) * h]; }), flat(c, { mark: 'scallop', size: 0.1 }), { x: 0, z, yaw: 0 }));
    const n = group(at(group(), 0, 0, 0)), body = card(...person(12.6, 'w', '#a83a5c', '#f2b632')), s = at(starCard(1.7), 0, 7.2, 0.3); body.position.y = s.position.y * 0; const up = group(body, s); up.position.y = 1.6; n.add(up); anim((t) => { const k = 1 + 0.16 * ramp(t, 1.6, 3) + 0.07 * Math.sin(t * 2.1); s.scale.set(k, k, 1); s.rotation.z = 0.12 * Math.sin(t); }); place(n, 14, { x: 0, z: -5.4, delay: 0.3, front: true });
    popup(Array.from({ length: 25 }, (_, k) => { const a = k / 24 * Math.PI; return [Math.cos(a) * 7, Math.sin(a) * 2.6]; }), flat('#c4dda4', { mark: 'scallop', size: 0.1 }), { x: 0, z: -4.4, yaw: 0, delay: 0.62, front: true });
    for (const [x, z, d] of [[-7.4, -2.4, 1.2], [7.4, -2.4, 1.4], [-5.4, 1.6, 1.7], [5.6, 1.8, 1.9]]) popup(...dovePiece(3), { x, z, sway: 0.4, delay: d });
    [[-7.6, 5], [-3.4, 4.6], [0.4, 5.6], [4, 4.8], [7.8, 5.2], [-5.4, 8.4], [2.2, 8.6], [6, 8.8]].forEach(([x, z], k) => popup(...lilyPiece(between(3.2, 4.2), [{}, { petal: C.rose, petal2: C.roseD }, { petal: '#f4c26a', petal2: '#e09a3a' }][k % 3]), { x, z, sway: 0.7, delay: 0.8 + k * 0.12 }));
  },
];
for (let i = 0; i < N; i++) { cur = i; rnd = P2.rng(5100 + i * 41); S[i](); }

// ---- camera: slow, low and theatrical; a different move every shot ---------------------------------------------------
const SHOTS = [ // [target dx, dy, dz, dist, pitch, azim]; a -> b over the shot
  [[0.8, 6.4, -5, 51, 30, 0.16], [0, 6.8, -5, 44, 25, 0.02]], [[-0.4, 6, -2, 51, 31, -0.2], [1, 6.8, -3, 48, 25, 0.08]], [[-3.4, 5.5, -4, 43, 25, -0.12], [0, 6.4, -4, 54, 27, 0.05]],
  [[-1, 6.6, -3, 46, 24, 0.22], [0.4, 5.2, -2, 48, 28, -0.04]], [[0, 8.5, -6, 48, 21, -0.14], [0, 6.8, -5, 53, 27, 0.06]], [[0, 6, -5, 54, 31, 0], [0, 7.2, -6, 49, 23, 0]],
  [[1.2, 6, -3, 48, 27, 0.3], [0, 6.6, -5, 48, 24, -0.08]], [[0, 7, -4, 50, 22, -0.16], [0, 6.6, -4, 53, 28, 0.1]], [[0, 6, -5, 53, 32, 0.12], [0, 6.4, -5, 47, 24, -0.02]],
  [[0, 9, -9, 50, 20, 0.1], [0, 6.4, -7, 52, 28, 0]], [[0, 8.6, -5, 57, 28, -0.16], [0, 9, -5, 54, 21, 0.08]], [[-1, 5.2, -4, 49, 27, -0.14], [0, 6, -5, 54, 28, 0.08]],
  [[1.2, 6.6, -5, 51, 25, 0.12], [-0.6, 6.8, -5, 50, 25, -0.1]], [[0, 5.8, -4, 55, 29, 0], [0, 7, -6, 50, 23, 0.04]], [[0, 8.6, -5, 47, 22, 0.14], [0, 7.6, -4, 53, 27, -0.05]],
  [[0, 4.6, -4, 45, 29, -0.1], [0, 7.6, -5, 54, 24, 0.08]], [[-0.4, 4.8, -2, 49, 31, 0.16], [1, 5.4, -2, 47, 26, 0]], [[0.8, 6.8, -4, 50, 27, -0.1], [0, 7.4, -4, 47, 23, 0.02]],
  [[0, 6.8, -5, 51, 28, 0.12], [0, 8.6, -7, 55, 22, -0.02]],
];
const shotAt = (t) => { let s = 0; for (let k = 0; k < N; k++) if (t >= START[k] - 1e-6) s = k; return s; };
const ease = (u) => u * u * (3 - 2 * u);
let shown = -1;
H.onStep((time) => {
  const s = shotAt(time); if (s !== shown) { shown = s; HS.forEach((l, k) => l.forEach((p) => { p.h.group.visible = k === s; })); SKYH[s].reset(1); }   // the painted sky already stands at the cut: no gap behind the rising pieces
  // a piece that rises later is not on the page before its turn, so nothing rises through it
  for (const p of HS[s]) if (!p.h.swayAmp) { const r = p.h.pivot.rotation, x = r.x; r.x = x > 0 ? x * 0.08 : x * Math.min(1, -x / 0.3); }   // the hinge's settling bounce is damped near upright, so stacked cards never cut into each other
  for (const p of HS[s]) if (p.front) p.h.pivot.rotation.x = Math.abs(p.h.pivot.rotation.x);
  for (const p of HS[s]) if (p.lead) p.h.pivot.rotation.x = p.lead.h.pivot.rotation.x;
  const lt = time - START[s] - 0.12; for (const p of HS[s]) if (p.d >= 0.3) { const k = ramp(lt, p.d - 0.04, p.d + 0.22); p.h.group.visible = k > 0.002; p.h.group.scale.setScalar(Math.max(0.002, k)); }   // only the diorama on stage is standing
  for (const d of DROPS[s]) { const k = 1 - ramp(time - START[s], d.t + 0.4, d.t + 0.75); if (k < 1) { d.h.group.scale.setScalar(Math.max(0.002, k)); d.h.group.visible = k > 0.002; } }   // a dropped piece is cleared off the page
  for (const f of ANIM[s]) f(time - START[s]);
});
H.onRestart(() => { shown = -1; });
H.setCameraController((time, dt, ctx) => {
  const s = shotAt(time), dur = (START[s + 1] ?? END) - START[s], u = ease(Math.min(1, (time - START[s]) / dur));
  const [dx, dy, dz, dist, pitch, az] = SHOTS[s][0].map((v, k) => v + (SHOTS[s][1][k] - v) * u), tgt = [ST[s][0] + dx, dy, ST[s][1] + dz];
  ctx.target.set(...tgt); ctx.setFocus(...tgt); ctx.camera.position.set(...polarCameraPos({ target: tgt, azim: az, pitchDeg: pitch, dist, time, drift: 0.08 })); ctx.camera.lookAt(ctx.target); ctx.fitShadow(ctx.lights, ctx.target);
});
for (let s = 0; s < N; s++) {
  H.cue(START[s], () => H.mixMood(moodOf(WORLD[s].mood)));
  H.cue(START[s] + 0.12, () => {                       // everything rises from the page just after the cut, on the paper sounds
    const list = HS[s].filter((p) => p.h !== SKYH[s]).sort((a, b) => a.h.order - b.h.order), one = list.filter((p) => p.d < 1), two = list.filter((p) => p.d >= 1);
    one.forEach((p, k) => H.fold(p.h, true, p.d + k * 0.012)); two.forEach((p) => H.fold(p.h, true, p.d));
  });
  for (const d of DROPS[s]) H.cue(START[s] + d.t, () => H.fold(d.h, false, 0));
}
H.start();
