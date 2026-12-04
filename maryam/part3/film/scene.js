// Sayyidah Maryam - Part 3: fifteen new pop-up dioramas about trials (ujian), slow camera moves, pieces that fold up from the ground.
// No faces: veiled silhouettes, signposts, storms, gates, a candle, a palm in the wind, calligraphy.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { polarCameraPos } from 'papercraft/lib/paper-motion.js';
import { createHarness, MOODS } from './harness.js';

await document.fonts.load('40px Amiri', 'مريم').catch(() => {});

const C = {
  night: '#232d63', night2: '#3a4a8c', dusk: '#5a4f93', teal: '#2f8082', tealD: '#1f5a60', cream: '#f4e8c8', creamD: '#e3d0a4',
  gold: '#e9b43f', goldD: '#c98a22', rose: '#dc93a8', roseD: '#b66683', terra: '#cb6240', terraD: '#9c4630', plum: '#6d4d8c', plumD: '#4c3366',
  sage: '#86a66f', sageD: '#5a7e52', sand: '#e6c590', sandD: '#c9a468', peach: '#f2b98b', sky: '#9cb9e0', ink: '#3a2a2a', wood: '#a86c3e',
  olive: '#7d8f4e', oliveD: '#566a36', water: '#7fb9d0', dove: '#f1e6cc', wine: '#7a2f3f',
};
const D = P2.draw2, { shade, mix } = P2;
const ST = Array.from({ length: 15 }, (_, i) => [[-66, -22, 22, 66][i % 4], [-66, -22, 22, 66][Math.floor(i / 4)]]);
const N = ST.length;
const START = [0, 4.2, 10.1, 15.3, 18.3, 22.4, 27.4, 31.9, 36.0, 39.3, 44.7, 49.0, 54.9, 61.5, 66.0], END = 71.95;
const WORLD = [
  { g: '#b9a77e', m: ['#f4e8c8', '#8a7a52'], mood: 'dusk', rip: 1 }, { g: '#6fa5a0', m: ['#f4e8c8', '#bfe0d2'], mood: 'day' },
  { g: '#a7cf88', m: ['#fff3c8', '#6f9e5a'], mood: 'golden' }, { g: '#38406a', m: ['#c8d6ff', '#7684c0'], mood: 'night', spark: 1 },
  { g: '#e8d9b0', m: ['#c9a468', '#fff3d0'], mood: 'day', rip: 1 }, { g: '#c9b07a', m: ['#f3d98c', '#8a6a3a'], mood: 'golden', rip: 1 },
  { g: '#7a6aa8', m: ['#f3d98c', '#c9bff0'], mood: 'dusk' }, { g: '#8fb3d8', m: ['#f9eed0', '#6a86b8'], mood: 'day' },
  { g: '#4d8fc4', m: ['#f9f3dc', '#2f6aa0'], mood: 'golden' }, { g: '#27345e', m: ['#9fb4e8', '#4a5f9e'], mood: 'night', spark: 1 },
  { g: '#e7c691', m: ['#fff0d0', '#b9803a'], mood: 'golden', rip: 1 }, { g: '#a9c9e6', m: ['#fff8dc', '#e3b04f'], mood: 'day' },
  { g: '#d9a0b4', m: ['#f9dfe6', '#b66683'], mood: 'dusk' }, { g: '#1f2b52', m: ['#f3d98c', '#8e9ed8'], mood: 'night', spark: 1 },
  { g: '#8a6a8a', m: ['#f4d9a8', '#5a3f5a'], mood: 'dusk', rip: 1 },
];
const KIND = ['cross', 'plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'sea', 'sea', 'plain', 'plain', 'plain', 'plain', 'plain'];
const FAR = '#6a7aa0';
const hazeFor = { night: '#1a2358', dusk: '#4a4a86', golden: '#f0c690', day: '#e8d9b0' };
const moodOf = (n) => {
  if (n === 'day') return 'day';
  const m = MOODS[n];
  return { ...m, post: { ...m.post, haze: hazeFor[n], hazeAmount: n === 'golden' ? 0.25 : 0.5 } };
};

const H = createHarness({ ground: FAR, stock: '#f7f0e2', autoOpen: false, roam: true, crossTurn: 40, bounds: { x0: -100, x1: 100, z0: -100, z1: 100 },
  view: { pitch: 47, dist: 40, target: [ST[0][0], 1.5, ST[0][1]] }, light: { leak: '#4a3a78' }, flapVoicing: null });
let rnd = P2.rng(4040);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const HS = ST.map(() => []);
let cur = 0;
const add = (h, d = 0) => { HS[cur].push({ h, d }); return h; };
const popup = (pts, paint, o = {}) => add(H.popup(pts, paint, { ...o, yaw: o.yaw ?? (o.cross === true ? 0.45 : 0), x: ST[cur][0] + (o.x || 0), z: ST[cur][1] + (o.z || 0) }), o.delay || 0);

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
const arabic = (txt, size, col, y = 0.5) => (P) => { const { box } = P; P.draw((g) => { g.save(); g.translate((box.x0 + box.x1) / 2, box.y0 + box.h * y); g.scale(1, -1); g.font = `${size}px Amiri`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }); };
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
const buildStation = (i) => {
  cur = i; rnd = P2.rng(1700 + i * 29);
  const S = [
    () => { // 1 a crossroads of wrong turns: a signpost, hedge walls, one small figure
      reserve(0, 0, 8); popup(...signpostPiece(12), { x: 0, z: -3 });
      for (const [x, z, w] of [[-12, -7, 10], [11, -9, 11], [-10, 5, 9], [12, 4, 9], [0, -14, 14]]) popup(hedgePts(w, 4.6), flat(C.sageD, { mark: 'scallop', size: 0.1 }), { x, z, yaw: 0 });
      popup(...figurePiece(4.4, { gown: C.plum, trim: C.gold }), { x: 1, z: 7 }); popup(...olivePiece(6), { x: -6, z: -11 });
      fill({ tufts: 8, bushes: 3, rocks: 4, tuft: '#8a7a52', bush: C.sageD, bloom: C.cream, rock: '#9c8456' });
    },
    () => { // 2 faith, good deeds, obeying: three plaques with a crescent, coins and a scroll
      reserve(0, 0, 8);
      for (const [x, col, icon] of [[-9, '#e8c1c8', 'crescent'], [0, '#c4e0da', 'coins'], [9, '#f1dfae', 'scroll']]) { popup(archPts(7, 10.5), iconPlaque(col, icon), { x, z: -4, yaw: 0 }); popup(rectPts(8.4, 1.6), flat(C.sandD, { mark: 'brick', size: 0.09 }), { x, z: -2.6, yaw: 0 }); }
      for (const [x, z] of [[-5, 4], [5, 5], [-11, 5], [11, 6]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 }); for (const x of [-4.5, 4.5]) popup(...lanternPiece(3.4), { x, z: 1.5 });
      popup(...figurePiece(4.6, { gown: C.teal, trim: C.cream }), { x: 0, z: 7 });
      fill({ tufts: 8, bushes: 3, rocks: 2, buds: 3, tuft: C.tealD, bush: C.sage, bloom: C.cream, rock: '#7fb5ae' });
    },
    () => { // 3 "we are free from trials": a sunny garden, a parasol, butterflies
      reserve(0, 0, 9); popup(...sunPiece(5), { x: 9, z: -15 });
      for (let k = 0; k < 3; k++) popup(cloudPts(13 - k * 2, 4.6), flat(mix('#fff4dc', '#e6efe0', k / 2)), { x: -10 + k * 8, z: -13 - k, yaw: 0 });
      popup(...parasolPiece(9), { x: -3, z: -2 }); popup(...figurePiece(4.2, { gown: C.rose, trim: C.gold }), { x: -3, z: 2.4 }); popup(...jarPiece(2.2), { x: 0, z: 3.6 });
      for (const [x, z] of [[4, -1], [7, 3], [-8, -4], [2, -7]]) popup(...butterflyPiece(between(2.4, 3.2)), { x, z, sway: 0.5 });
      for (const [x, z] of [[-9, 5], [8, 6], [-4, 8], [4, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      popup(...olivePiece(6), { x: 12, z: -5 });
      fill({ lilies: 4, tufts: 10, bushes: 4, tuft: '#6f9e5a', bush: C.sage, bloom: C.gold, rock: C.sandD });
    },
    () => { // 4 not so: a storm closes over the same garden, rain and lightning, one lantern lit
      reserve(0, 3, 6); stormSet(0, -11, 26); stormSet(-9, -8, 16, ['#323862', '#414878', '#50588f']);
      popup(lightningPts(13), flat('#f2c94a'), { x: 8, z: -3, yaw: 0 }); rain(14, -13, 13, -1.5, 9);
      popup(...figurePiece(4.4, { gown: C.plum, trim: C.gold }), { x: -3, z: 5 }); popup(...lanternPiece(4), { x: 3, z: 5 }); H.lamp(ST[i][0] + 3, 3.5, ST[i][1] + 4, 1.4);
      popup(...windPalm(9), { x: -11, z: 1, yaw: 0.1 });
      fill({ stars: 0, tufts: 8, bushes: 3, rocks: 3, tuft: '#4a5a8a', bush: '#4a6aa0', bloom: C.cream, rock: '#5a68a8' });
    },
    () => { // 5 the Quran never taught this: a bubble of "no trials" crossed out, above an open book
      reserve(0, 0, 8); popup(cloudPts(17, 10), bubblePaint, { x: 0, z: -9, yaw: 0 });
      for (const [x, z, a] of [[-6, -5, -0.3], [0, -6, 0], [6, -5, 0.3]]) popup(...beamPiece(between(10, 13), 3.6), { x, z, yaw: a });
      popup(...rehalPiece(9), { x: 0, z: 0 });
      for (const [x, z] of [[-8, 5], [8, 5], [-4, 9], [4, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      fill({ stars: 3, tufts: 8, bushes: 3, rocks: 2, tuft: C.sageD, bush: C.sage, bloom: C.gold, rock: C.sandD });
    },
    () => { // 6 the obedient servant: a tree with deep roots (a cutaway of the soil)
      reserve(0, 0, 8); popup(...rootTree(15), { x: 0, z: -3 });
      popup(...figurePiece(4.2, { gown: C.teal, trim: C.cream }), { x: -7, z: 4 }); popup(...sujudPiece(4.6, { gown: C.plum, trim: C.gold }), { x: 6, z: 5 });
      for (const x of [-11, 11]) popup(...datePalm(8), { x, z: -7, yaw: x < 0 ? 0.12 : -0.12 });
      for (const [x, z] of [[-4, 8], [2, 9]]) popup(...lilyPiece(3.4), { x, z, sway: 0.7 });
      fill({ tufts: 8, bushes: 4, rocks: 4, buds: 2, tuft: '#8a6a3a', bush: C.sageD, bloom: C.cream, rock: '#8a6a3a' });
    },
    () => { // 7 a staircase of obedience up to a lantern, a climber on its steps
      reserve(0, 0, 8); for (let k = 0; k < 3; k++) popup(cloudPts(14 - k * 2, 4.6), flat(mix('#d9d0f0', '#b9aee0', k / 2)), { x: -10 + k * 9, z: -13 - k, yaw: 0 });
      popup(...stairsPiece(15), { x: -1, z: -4 });
      for (const [x, z] of [[-9, 3], [9, 2], [-5, 8], [6, 8]]) popup(...starPiece(between(2.6, 3.8), pick([C.gold, C.cream])), { x, z, sway: 0.5 });
      popup(...lanternPiece(3.4), { x: 8, z: -2 }); popup(...lanternPiece(3.4), { x: -9, z: -2 });
      fill({ stars: 6, tufts: 6, bushes: 3, rocks: 3, tuft: '#5a4f98', bush: '#6a5aa0', bloom: C.gold, rock: '#6a5aa0' });
    },
    () => { // 8 do and refrain: an open glowing gate and a closed, barred one
      reserve(0, 0, 9); popup(...gatePiece(true, 14), { x: -7.5, z: -5 }); popup(...gatePiece(false, 14), { x: 7.5, z: -5 });
      popup(picketPts(9, 4), flat(C.cream, { mark: 'brick', size: 0.08 }), { x: -16, z: -3, yaw: 0 }); popup(picketPts(9, 4), flat(C.cream, { mark: 'brick', size: 0.08 }), { x: 16, z: -3, yaw: 0 });
      popup(...figurePiece(4.4, { gown: C.teal, trim: C.cream }), { x: -3, z: 4 }); popup(...dovePiece(3), { x: -9, z: 1 });
      for (const [x, z] of [[4, 5], [10, 4], [0, 9]]) popup(...tuftPiece(2.6, C.sageD), { x, z });
      fill({ lilies: 3, tufts: 8, bushes: 3, rocks: 2, tuft: '#6a86b8', bush: '#6a98b8', bloom: C.cream, rock: C.sandD });
    },
    () => { // 9 a calm sea, a small boat, a low sun
      reserve(0, 0, 8); popup(...sunPiece(5), { x: 6, z: -16 });
      H.stack(ST[i][0], ST[i][1] - 9, [[34, 3.2, '#5a9fd0'], [34, 4.4, '#4688c0'], [34, 5.4, '#3a74ac']].map(([w, h, c], k) => ({ pts: wavePts(w, h, 0.16, k), paint: flat(c, { mark: 'wave', size: 0.1 }), d: k * 0.9 })), { yaw: 0 }).forEach((h2) => add(h2));
      popup(...boatPiece(6), { x: 0, z: 0 });
      for (let k = 0; k < 3; k++) popup(cloudPts(11 - k, 3.8), flat('#fff4dc'), { x: -11 + k * 10, z: -14 - k, yaw: 0 });
      for (const [x, z] of [[-9, 5], [9, 6]]) popup(...dovePiece(2.8), { x, z, sway: 0.4 });
      fill({ tufts: 0, bushes: 0, rocks: 2, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: '#3a74ac' });
    },
    () => { // 10 the same sea in a storm: tall dark waves, rain, a tossed boat
      reserve(0, 0, 8); stormSet(0, -13, 28);
      H.stack(ST[i][0], ST[i][1] - 7, [[34, 6, '#32508a'], [34, 8.4, '#27407a'], [34, 10.4, '#1d3368']].map(([w, h, c], k) => ({ pts: wavePts(w, h, 0.3, k * 1.7, 10), paint: flat(c, { mark: 'wave', size: 0.1 }), d: k * 0.9 })), { yaw: 0 }).forEach((h2) => add(h2));
      popup(...boatPiece(5), { x: 3, z: 0 }); popup(lightningPts(12), flat('#f2c94a'), { x: -9, z: -6, yaw: 0 }); rain(12, -13, 13, 0, 8);
      fill({ tufts: 0, bushes: 0, rocks: 1, stars: 0, tuft: '#27345e', bush: '#27345e', bloom: C.cream, rock: '#32508a' });
    },
    () => { // 11 the name that stayed: a tall stone tablet with MARYAM in gold
      reserve(0, 0, 8);
      H.stack(ST[i][0], ST[i][1] - 6, [[10.4, 19, '#bfa56a', 0], [8.8, 17, C.cream, 0.7], [7.2, 15, '#2a5a60', 1.4]].map(([w, h, c, d], k) => ({ pts: tabletPts(w, h), paint: k === 2 ? (P) => { flat(c)(P); arabic('مريم', 4.4, C.gold, 0.5)(P); } : flat(c, { mark: k ? null : 'brick', size: 0.09 }), d })), { yaw: 0 }).forEach((h2) => add(h2));
      for (const x of [-9, 9]) { popup(...lanternPiece(5), { x, z: -2 }); popup(...datePalm(10), { x: x * 1.6, z: -8, yaw: x < 0 ? 0.1 : -0.1 }); }
      for (const [x, z] of [[-6, 4], [6, 4], [-2, 8], [2, 9]]) popup(...lilyPiece(between(3.2, 4.2)), { x, z, sway: 0.7 });
      fill({ lilies: 4, tufts: 8, bushes: 3, rocks: 3, tuft: '#9a7a3a', bush: C.sage, bloom: C.gold, rock: C.sandD });
    },
    () => { // 12 introduced by God in the Quran: a halo of light over a veiled figure and an open book
      reserve(0, 2, 6);
      H.stack(ST[i][0] - 1, ST[i][1] - 6, [[14.5, "#fff1c4", 0], [11.6, "#ffe6a0", 0.7], [8.8, "#fff8dc", 1.4]].map(([w, c, d], k) => ({ pts: discPts(w / 2), paint: flat(c), d })), { yaw: 0 }).forEach((h2) => add(h2));
      for (const [x, z, a] of [[-8, -3, -0.35], [8, -3, 0.35]]) popup(...beamPiece(between(11, 14), 3.6), { x, z, yaw: a });
      popup(...figurePiece(6.2, { gown: C.plum, trim: C.gold }), { x: -2, z: 1 }); popup(...rehalPiece(8), { x: 5, z: 3 });
      for (const [x, z] of [[-9, 5], [-5, 8], [2, 9], [9, 8]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      fill({ stars: 4, tufts: 8, bushes: 3, rocks: 2, tuft: '#4a63a8', bush: '#4a6aa8', bloom: C.cream, rock: '#6a7ac0' });
    },
    () => { // 13 guarding purity: veils hung like curtains round a single lily on a stone step
      reserve(0, 1, 6);
      for (const [x, col] of [[-8, '#f0c8d4'], [-2.6, '#f6e8cc'], [2.6, '#d8cdf0'], [8, '#f0c8d4']]) popup(veilPts(5, 14), flat(col, { mark: 'hatch', size: 0.12 }), { x, z: -7 - Math.abs(x) * 0.15, yaw: 0, sway: 0.4 });
      popup(rectPts(9, 2), flat(C.sandD, { mark: 'brick', size: 0.09 }), { x: 0, z: -2, yaw: 0 }); popup(rectPts(6, 3.4), flat(C.creamD, { mark: 'brick', size: 0.09 }), { x: 0, z: -1.2, yaw: 0, delay: 0.1 });
      popup(...lilyPiece(10, { petal: C.cream, petal2: C.creamD, centre: C.gold }), { x: 0, z: 1.4, sway: 0.3 });
      for (const [x, z] of [[-8, 4], [8, 4], [-4, 8], [4, 8], [-11, 8], [11, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      fill({ buds: 6, lilies: 3, tufts: 8, bushes: 3, tuft: '#9a6a82', bush: C.sage, bloom: C.cream, rock: C.roseD });
    },
    () => { // 14 steadfast obedience: a candle in a glass lantern while the wind swirls past
      reserve(0, 0, 6); popup(...candlePiece(9), { x: 0, z: -1 }); H.lamp(ST[i][0], 5, ST[i][1] - 0.6, 1.6);
      for (const [x, z, R] of [[-9, -4, 4.6], [9, -3, 4.2], [-11, 4, 3.6], [11, 5, 3.8]]) popup(swirlPts(R), flat('#8fa0c8'), { x, z, yaw: 0, sway: 0.2 });
      for (const [x, z] of [[-6, 6], [6, 7], [0, 9]]) popup(...starPiece(between(2.6, 3.6)), { x, z, sway: 0.5 }); popup(...moonPiece(3.2), { x: -9, z: -12 });
      fill({ stars: 8, tufts: 6, bushes: 2, rocks: 2, tuft: '#34508a', bush: '#3a5a98', bloom: C.gold, rock: '#4a5f9e' });
    },
    () => { // 15 was she free from trials? no: a palm bent by the wind under dark clouds, a lit lantern, a question
      reserve(0, 0, 8); stormSet(0, -12, 26, ['#4a3f5a', '#5a4a6a', '#6a5a7a']);
      popup(...windPalm(14), { x: -5, z: -2, yaw: 0.1 }); popup(...lanternPiece(4.4), { x: 4, z: 3 }); H.lamp(ST[i][0] + 4, 3.8, ST[i][1] + 3.2, 1.3);
      popup(discPts(5.6), (P) => { flat(C.gold)(P); latin('?', 8.6, '#6a3a10', 0.5, 700)(P); }, { x: 8, z: -6, yaw: 0 });
      popup(...figurePiece(4.4, { gown: C.plum, trim: C.gold }), { x: -1, z: 6 });
      fill({ stars: 0, tufts: 8, bushes: 3, rocks: 3, tuft: '#7a5a6a', bush: '#7a6a7a', bloom: C.cream, rock: '#7a5a6a' });
    },
  ];
  S[i]();
};
for (let i = 0; i < N; i++) buildStation(i);

// ---- camera: slow, calm moves, a different one every shot -----------------------------------------------------------------
const SHOTS = [ // [target dx, dy, dz, dist, pitch, azim]; a -> b over the shot
  { n: 'slow crane up', a: [0, 2, 0, 46, 36, 0.15], b: [0, 4, -2, 54, 46, -0.05] },
  { n: 'slow truck', a: [-7, 3, -2, 46, 40, 0], b: [7, 3, -2, 46, 40, 0] },
  { n: 'slow push-in', a: [0, 3, -2, 58, 42, 0.1], b: [0, 3, -2, 46, 38, 0.1] },
  { n: 'slow pull-back', a: [0, 4, -3, 44, 36, 0], b: [0, 5, -3, 58, 44, 0] },
  { n: 'slow orbit', a: [0, 4, -2, 50, 40, -0.3], b: [0, 4, -2, 48, 42, 0.3] },
  { n: 'slow tilt up', a: [0, 1, 4, 46, 34, 0.05], b: [0, 10, -2, 52, 42, 0.05] },
  { n: 'slow diagonal rise', a: [-5, 2, 6, 46, 36, -0.15], b: [4, 7, -4, 52, 44, 0.15] },
  { n: 'slow pan', a: [-8, 3, -2, 48, 38, -0.2], b: [8, 3, -2, 48, 38, 0.2] },
  { n: 'slow orbit (reverse)', a: [0, 3, -2, 56, 44, 0.3], b: [0, 3, -2, 50, 40, -0.25] },
  { n: 'slow push-in', a: [0, 3, -3, 60, 42, -0.1], b: [0, 4, -3, 46, 36, 0.1] },
  { n: 'slow crane down', a: [0, 6, -2, 58, 50, 0], b: [0, 4, -2, 48, 38, 0] },
  { n: 'slow orbit', a: [0, 5, -3, 52, 40, -0.3], b: [0, 5, -3, 50, 44, 0.3] },
  { n: 'slow dolly', a: [0, 3, 2, 54, 40, 0.12], b: [0, 3, -2, 44, 36, 0.12] },
  { n: 'slow push-in', a: [0, 3, -2, 54, 40, 0], b: [0, 3, -2, 42, 34, 0.05] },
  { n: 'slow pull-back + rise', a: [0, 3, -2, 44, 36, 0], b: [0, 6, -3, 64, 52, 0] },
];
const shotAt = (t) => { let s = 0; for (let k = 0; k < N; k++) if (t >= START[k]) s = k; return s; };
const ease = (u) => u * u * (3 - 2 * u);
H.setCameraController((time, dt, ctx) => {
  const s = shotAt(time), sh = SHOTS[s], dur = (START[s + 1] ?? END) - START[s], u = ease(Math.min(1, (time - START[s]) / dur));
  const [dx, dy, dz, dist, pitch, az] = sh.a.map((v, k) => v + (sh.b[k] - v) * u);
  const tgt = [ST[s][0] + dx, dy, ST[s][1] + dz];
  ctx.target.set(...tgt);
  ctx.camera.position.set(...polarCameraPos({ target: tgt, azim: az, pitchDeg: pitch, dist, time, drift: 0.1 }));
  ctx.camera.lookAt(ctx.target);
  ctx.fitShadow(ctx.lights, ctx.target);
});
for (let s = 0; s < N; s++) {
  H.cue(START[s], () => H.mixMood(moodOf(WORLD[s].mood)));
  H.cue(START[s] + 0.25, () => { const list = HS[s].slice().sort((a, b) => a.h.order - b.h.order); list.forEach((p, k) => H.fold(p.h, true, p.d + k * 0.018)); });
}
H.start();
