// Sayyidah Maryam - Part 2: fourteen new pop-up dioramas, a different camera move in every shot (crane, orbit, truck, tilt, top-down, push, pull-back).
// Maryam is never drawn with a face: veiled silhouettes, palms, doves, rugs, pillars, light and calligraphy.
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
// where each of the 14 dioramas stands on the sheet (chosen so every camera looks into the sheet, not off its edge)
const ST = [[-66, 66], [-22, 22], [22, 22], [-66, -22], [-22, -22], [-22, 66], [-66, 22], [22, -22], [22, 66], [66, -22], [-66, -66], [66, 22], [-22, -66], [66, 66]];
const N = ST.length;
const START = [0, 5.7, 13.7, 18.2, 22.9, 28.0, 32.8, 38.2, 45.0, 50.1, 53.3, 58.6, 64.6, 74.0], END = 80.3;
const WORLD = [
  { g: '#9bbf8e', m: ['#f4e8c8', '#6f9e72'], mood: 'golden' }, { g: '#4f9c94', m: ['#f4e8c8', '#bfe0d2'], mood: 'day' },
  { g: '#e9c995', m: ['#c9a468', '#f6e2bd'], mood: 'golden' }, { g: '#7aa0cf', m: ['#fbe9b0', '#dfe9f8'], mood: 'day' },
  { g: '#4a3f7d', m: ['#f3d98c', '#a79ce0'], mood: 'dusk' }, { g: '#ecdcae', m: ['#c9a468', '#fff3d0'], mood: 'day' },
  { g: '#d89a8a', m: ['#fbe0cf', '#a85b52'], mood: 'dusk' }, { g: '#1f2b62', m: ['#f3d98c', '#8e9ed8'], mood: 'night' },
  { g: '#c98b62', m: ['#f3d6a8', '#8a4a2e'], mood: 'golden' }, { g: '#3f7f86', m: ['#f4e8c8', '#9fd0cc'], mood: 'dusk' },
  { g: '#9fb877', m: ['#f4f0d6', '#5a7e52'], mood: 'day' }, { g: '#d9a56e', m: ['#fff0d0', '#a6683a'], mood: 'golden' },
  { g: '#8fb0d8', m: ['#f9eed0', '#6a86b8'], mood: 'day' }, { g: '#f1bf92', m: ['#fff0d0', '#cf8a5c'], mood: 'golden' },
];
const KIND = ['river', 'plain', 'tiles', 'plain', 'rug', 'plain', 'plain', 'plain', 'rows', 'rows', 'path', 'plain', 'plain', 'plain'];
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
    if (kind === 'river') { const pts = Array.from({ length: 24 }, (_, k) => [sx - 30 + k * 2.6, sz + 9 + Math.sin(k * 0.55) * 4.2 - k * 0.12]); band(g, X, Z, ppu, pts, 6.4, shade(C.water, -0.1)); band(g, X, Z, ppu, pts, 5.2, C.water); band(g, X, Z, ppu, pts.map(([x, z]) => [x, z - 0.4]), 1.6, '#cfe8ee'); }
    if (kind === 'path') { const pts = Array.from({ length: 18 }, (_, k) => [sx + Math.sin(k * 0.5) * 7 - 2, sz + 32 - k * 3.1]); band(g, X, Z, ppu, pts, 6.6, '#d9b983'); band(g, X, Z, ppu, pts, 5.4, '#f4dca0'); }
    if (kind === 'rug') { rectG(g, X, Z, ppu, sx - 8, sz - 5, 16, 22, C.wine); rectG(g, X, Z, ppu, sx - 7.2, sz - 4.2, 14.4, 20.4, C.gold); rectG(g, X, Z, ppu, sx - 6.6, sz - 3.6, 13.2, 19.2, '#2f6f78');
      g.fillStyle = '#e8c76a'; g.beginPath(); g.moveTo(X(sx - 3.2), Z(sz + 4)); g.lineTo(X(sx - 3.2), Z(sz - 0.6)); g.quadraticCurveTo(X(sx), Z(sz - 4.4), X(sx + 3.2), Z(sz - 0.6)); g.lineTo(X(sx + 3.2), Z(sz + 4)); g.closePath(); g.fill();
      g.fillStyle = '#1f5a60'; g.beginPath(); g.moveTo(X(sx - 2.4), Z(sz + 4)); g.lineTo(X(sx - 2.4), Z(sz - 0.2)); g.quadraticCurveTo(X(sx), Z(sz - 3.2), X(sx + 2.4), Z(sz - 0.2)); g.lineTo(X(sx + 2.4), Z(sz + 4)); g.closePath(); g.fill();
      for (let k = 0; k < 5; k++) rectG(g, X, Z, ppu, sx - 5 + k * 2.4, sz + 8, 1.2, 6, k % 2 ? '#e8c76a' : '#cb6240'); }
    if (kind === 'tiles') for (let a = -6; a < 6; a++) for (let b = -5; b < 6; b++) if ((a + b) & 1) rectG(g, X, Z, ppu, sx + a * 3.2, sz + b * 3.2 + 3, 3.2, 3.2, 'rgba(120,70,40,0.22)');
    if (kind === 'rows') for (let row = 0; row < 3; row++) { rectG(g, X, Z, ppu, sx - 15, sz + row * 6.2 - 2.5, 30, 4.4, C.gold); rectG(g, X, Z, ppu, sx - 14.6, sz + row * 6.2 - 2.1, 29.2, 3.6, row % 2 ? '#6d4d8c' : '#2f6f78'); }
    for (let k = 0; k < 420; k++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 29, x = X(sx + Math.cos(a) * d), z = Z(sz + Math.sin(a) * d), s = (0.12 + r() * 0.22) * ppu;
      g.fillStyle = P2.rgba(W.m[k % 2], 0.5 + r() * 0.3);
      if (i === 7 || i === 4) { g.beginPath(); g.moveTo(x, z - s * 1.6); g.lineTo(x + s * 0.4, z - s * 0.4); g.lineTo(x + s * 1.6, z); g.lineTo(x + s * 0.4, z + s * 0.4); g.lineTo(x, z + s * 1.6); g.lineTo(x - s * 0.4, z + s * 0.4); g.lineTo(x - s * 1.6, z); g.lineTo(x - s * 0.4, z - s * 0.4); g.closePath(); g.fill(); }
      else if (i === 2 || i === 8 || i === 11) { g.beginPath(); g.ellipse(x, z, s * 2.2, s * 0.5, 0, 0, 7); g.fill(); }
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
const sujudPiece = (h = 4.4, c = {}) => P2.drawnPiece((g, ink) => {          // a veiled figure in prostration seen from behind: a rounded mound of cloth and two soles
  const gown = c.gown || C.plum, veil = c.veil || shade(gown, 0.14), trim = c.trim || C.gold;
  g.fillStyle = ink(shade(C.cream, -0.05)); D.ell(g, -0.14 * h, 0.07 * h, 0.1 * h, 0.07 * h); D.ell(g, 0.14 * h, 0.07 * h, 0.1 * h, 0.07 * h);
  g.fillStyle = ink(shade(gown, -0.2)); g.beginPath(); g.moveTo(-0.5 * h, 0.1 * h); g.bezierCurveTo(-0.52 * h, 0.62 * h, 0.52 * h, 0.62 * h, 0.5 * h, 0.1 * h); g.closePath(); g.fill();
  g.fillStyle = ink(gown); g.beginPath(); g.moveTo(-0.44 * h, 0.12 * h); g.bezierCurveTo(-0.46 * h, 0.54 * h, 0.46 * h, 0.54 * h, 0.44 * h, 0.12 * h); g.closePath(); g.fill();
  g.fillStyle = ink(veil); g.beginPath(); g.moveTo(-0.34 * h, 0.3 * h); g.bezierCurveTo(-0.3 * h, 0.58 * h, 0.3 * h, 0.58 * h, 0.34 * h, 0.3 * h); g.bezierCurveTo(0.16 * h, 0.4 * h, -0.16 * h, 0.4 * h, -0.34 * h, 0.3 * h); g.closePath(); g.fill();
  g.fillStyle = ink(trim); D.rect(g, -0.44 * h, 0.12 * h, 0.88 * h, 0.04 * h, 0.01 * h);
}, { w: 1.1 * h, h: 0.62 * h });
const rukukPiece = (h = 4.6, c = {}) => P2.drawnPiece((g, ink) => {          // bowing with hands on the knees, in profile: legs, a level back under a long veil, a lowered head
  const gown = c.gown || C.teal, veil = c.veil || shade(gown, 0.16), trim = c.trim || C.gold;
  g.fillStyle = ink(shade(gown, -0.2)); D.poly(g, [[0.04 * h, 0], [0.4 * h, 0], [0.34 * h, 0.5 * h], [0.1 * h, 0.5 * h]]);
  g.fillStyle = ink(gown); D.poly(g, [[0.07 * h, 0.02 * h], [0.37 * h, 0.02 * h], [0.32 * h, 0.48 * h], [0.12 * h, 0.48 * h]]);
  g.fillStyle = ink(trim); D.rect(g, 0.06 * h, 0.03 * h, 0.32 * h, 0.04 * h, 0.01 * h);
  g.fillStyle = ink(shade(veil, -0.1)); D.rect(g, -0.34 * h, 0.46 * h, 0.7 * h, 0.2 * h, 0.08 * h);
  g.fillStyle = ink(veil); D.rect(g, -0.32 * h, 0.5 * h, 0.64 * h, 0.17 * h, 0.08 * h);
  g.fillStyle = ink(veil); D.ell(g, -0.4 * h, 0.5 * h, 0.1 * h, 0.1 * h);
  g.fillStyle = ink(gown); D.poly(g, [[-0.26 * h, 0.5 * h], [-0.18 * h, 0.5 * h], [-0.1 * h, 0.24 * h], [-0.18 * h, 0.22 * h]]);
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

// ---- the fourteen dioramas -------------------------------------------------------------------------------------------
const buildStation = (i) => {
  cur = i; rnd = P2.rng(900 + i * 23);
  const S = [
    () => { // 1 Maryam's palm beside a stream: the mother of Isa, told in symbols (palm, dates, water, dove)
      reserve(0, -3, 8);
      for (let k = 0; k < 4; k++) popup(ridgePts(18 + k * 3, 6 + (k % 2) * 2, k), flat(mix('#a9bdd9', '#d3dcec', k / 3)), { x: -16 + k * 11, z: -20 - k * 1.5, yaw: 0 });
      popup(...datePalm(13), { x: -1, z: -7, yaw: 0.12, sway: 0.4 }); popup(...datePalm(8.5), { x: 9.5, z: -10, yaw: -0.2, sway: 0.4 });
      popup(...olivePiece(6.5), { x: -10, z: -5 }); popup(...olivePiece(5), { x: -14, z: 2 });
      popup(...figurePiece(4, { gown: C.plum, trim: C.gold }), { x: -3, z: 3.2 }); popup(...jarPiece(2.4), { x: 1.4, z: 4.6 }); popup(...jarPiece(1.8), { x: 3.4, z: 3.6 });
      popup(...dovePiece(3.4), { x: 7, z: -1 }); popup(...dovePiece(2.6), { x: -7, z: -12 });
      fill({ tufts: 8, bushes: 4, rocks: 3, lilies: 3, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: C.sandD });
    },
    () => { // 2 the chosen: a stepped dais with a golden star, a crowd of veiled figures looking up (from behind)
      reserve(0, -4, 9);
      H.stack(ST[i][0], ST[i][1] - 9, [[22, 4, C.sandD], [16, 7.5, C.creamD], [10.5, 11, C.cream]].map(([w, h, c], k) => ({ pts: rectPts(w, h), paint: flat(c, { mark: 'brick', size: 0.1 }), d: k * 0.8 })), { yaw: 0 }).forEach((h2) => add(h2));
      popup(...starPiece(10, C.gold), { x: 0, z: -3.2, sway: 0.2 });
      for (const x of [-9, 9]) popup(...lanternPiece(5), { x, z: -3 });
      row(5, -9, 9, 2.6, (k) => figurePiece(4.2, { gown: gownAt(k)[0], trim: gownAt(k)[1] }), 0.5); row(4, -6.5, 6.5, 7.4, (k) => figurePiece(4.4, { gown: gownAt(k + 3)[0], trim: gownAt(k + 3)[1] }), 0.5);
      fill({ stars: 8, tufts: 8, bushes: 3, buds: 3, tuft: '#3e857d', bush: '#4f9c94', bloom: C.cream, rock: '#6fb5ac' });
    },
    () => { // 3 faith, purity, worship: three pillars with their symbols
      reserve(0, -3, 10);
      for (const [x, c] of [[-9, '#e8c1c8'], [0, '#c4e0da'], [9, '#f1dfae']]) arch(x, -8, 8, 13, shade(c, -0.12), { mark: 'brick', size: 0.1 });
      popup(...pillarPiece(13, 'crescent', '#e8c1c8'), { x: -9, z: -3 }); popup(...pillarPiece(13, 'drop', '#c4e0da'), { x: 0, z: -3 }); popup(...pillarPiece(13, 'beads', '#f1dfae'), { x: 9, z: -3 });
      for (const x of [-9, 0, 9]) popup(...lanternPiece(2.8), { x: x + 3, z: 1.5 });
      popup(...dovePiece(3), { x: -4.5, z: 4 }); popup(...dovePiece(2.4), { x: 5, z: 5 });
      for (const [x, z] of [[-12, 5], [12, 4], [-6, 8], [7, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      fill({ tufts: 8, bushes: 3, rocks: 3, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: C.sandD });
    },
    () => { // 4 more than a mother: a star rises far above one quiet veiled figure
      reserve(0, 3, 7);
      for (let k = 0; k < 3; k++) popup(cloudPts(14 - k * 2, 5), flat(mix('#ffffff', '#c9d6ee', 0.15 + k * 0.25)), { x: -9 + k * 9, z: -13 - k, yaw: 0 });
      popup(...starPiece(21, C.gold), { x: 3, z: -9, sway: 0.2 }); popup(...starPiece(9, C.cream), { x: -10, z: -7, sway: 0.3 });
      popup(...figurePiece(4.6, { gown: C.plum, trim: C.gold }), { x: 0, z: 4 }); popup(...olivePiece(6), { x: -7, z: 2 }); popup(...olivePiece(4.4), { x: 8, z: 5 });
      popup(...dovePiece(3), { x: 6, z: -2 });
      fill({ tufts: 8, bushes: 3, rocks: 2, lilies: 3, tuft: '#5a8c5a', bush: '#6a9c6a', bloom: C.cream, rock: '#a8b8d8' });
    },
    () => { // 5 servitude: a veiled figure in sujud on a prayer rug under hanging lamps (seen from above)
      reserve(0, 6, 9);
      popup(...sujudPiece(9.5, { gown: C.plum, trim: C.gold }), { x: 0, z: 6 });
      for (const [x, z] of [[-10, -2], [10, -2], [-9, 14], [9, 14]]) { popup(...lanternPiece(5), { x, z }); }
      popup(...lanternPiece(7), { x: 0, z: -9 }); H.lamp(ST[i][0], 5, ST[i][1] - 9, 1.6);
      for (const [x, z] of [[-6, 1], [6, 1], [-7, 11], [7, 11], [0, 15]]) popup(...starPiece(between(2.4, 3.4)), { x, z, sway: 0.4 });
      fill({ stars: 10, tufts: 4, bushes: 2, rocks: 1, tuft: '#5a4f98', bush: '#6a5aa0', bloom: C.gold, rock: '#6a5aa0' });
    },
    () => { // 6 confirmed in the Quran: an open book on a stand, beams of pale light, an arched niche
      reserve(0, -1, 8); nested(0, -10, 14, 15, [C.cream, C.gold, '#e9d7a3'], 0.7);
      for (const [x, z, a] of [[-6, -6, -0.3], [0, -7, 0], [6, -6, 0.3]]) popup(...beamPiece(between(12, 15), 4), { x, z, yaw: a });
      popup(...rehalPiece(10), { x: 0, z: -1 });
      for (const [x, z] of [[-8, 4], [8, 4], [-5, 9], [5, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      for (const x of [-10, 10]) popup(...lanternPiece(4.4), { x, z: -3 });
      fill({ stars: 6, lilies: 3, tufts: 8, bushes: 3, tuft: C.sageD, bush: C.sage, bloom: C.gold, rock: C.sandD });
    },
    () => { // 7 QS. Ali 'Imran 43 and the bismillah on a hanging banner between two poles
      reserve(0, -2, 10);
      for (const x of [-9.5, 9.5]) popup(archPts(0.9, 17), flat(C.wood), { x, z: -5, yaw: 0 });
      popup(archPts(24, 3.2).map(([x, y]) => [x, y]), flat(C.terraD, { mark: 'hatch', size: 0.1 }), { x: 0, z: -5.2, yaw: 0, delay: 0 });
      popup(bannerPts(16, 10.5), (P) => { flat(C.cream, { mark: 'brick', size: 0.07 })(P); arabic('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 1.45, C.terraD, 0.78)(P); latin('QS. Ali ‘Imran : 43', 1.0, C.tealD, 0.4, 700)(P); }, { x: 0, z: -4.4, yaw: 0 });
      for (const x of [-14, 14]) popup(...olivePiece(8), { x, z: -6 });
      for (const [x, z] of [[-6, 3], [6, 3], [-12, 6], [12, 6]]) popup(...lanternPiece(3.4), { x, z });
      for (const [x, z] of [[-3, 6], [3, 7], [-9, 9], [9, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      fill({ tufts: 8, bushes: 4, rocks: 2, tuft: '#b0654f', bush: C.sage, bloom: C.cream, rock: '#b0654f' });
    },
    () => { // 8 the verse (QS. 3:43) in a gold star medallion, falling stars
      reserve(0, 0, 10);
      H.stack(ST[i][0], ST[i][1] - 7, [{ pts: starPts(10.4, 0.84), paint: flat(C.gold, { mark: 'scallop', size: 0.1 }), d: 0 },
        { pts: starPts(9, 0.86), paint: flat('#2c4a96'), d: 0.8 },
        { pts: starPts(8, 0.88), paint: (P) => { flat('#1f3a7e')(P); ['يٰمَرْيَمُ اقْنُتِيْ لِرَبِّكِ', 'وَاسْجُدِيْ وَارْكَعِيْ', 'مَعَ الرّٰكِعِيْنَ'].forEach((l, k) => arabic(l, 2.0, k === 2 ? C.gold : C.cream, 0.7 - k * 0.2)(P)); }, d: 1.6 }], { yaw: 0 }).forEach((h2) => add(h2));
      for (const [x, z] of [[-9, 4], [9, 4], [-5, 8], [5, 8]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      for (const [x, z] of [[-12, -6], [12, -6], [-13, 2], [13, 1], [0, 9]]) popup(...starPiece(between(3, 5), pick([C.gold, C.cream])), { x, z, sway: 0.5 });
      popup(...moonPiece(3), { x: 10, z: -12 });
      fill({ stars: 12, tufts: 6, bushes: 2, rocks: 2, tuft: '#3a4a90', bush: '#4a5f9a', bloom: C.gold, rock: '#5a68a8' });
    },
    () => { // 9 obey, prostrate: an arcade of arches, veiled figures in sujud on rugs
      reserve(0, 4, 10);
      for (let k = 0; k < 5; k++) arch(-14 + k * 7, -11, 6.4, 11, k % 2 ? '#d9a574' : '#e9c995', { mark: 'brick', size: 0.09 });
      for (let k = 0; k < 6; k++) popup(...pillarPiece(9.5, null, C.cream), { x: -17.5 + k * 7, z: -8 });
      row(5, -11, 11, 1.0, (k) => sujudPiece(4.6, { gown: gownAt(k)[0], trim: gownAt(k)[1] }), 0.15); row(4, -8, 8, 7.2, (k) => sujudPiece(4.6, { gown: gownAt(k + 2)[0], trim: gownAt(k + 2)[1] }), 0.15); row(3, -5, 5, 13.4, (k) => sujudPiece(4.6, { gown: gownAt(k + 4)[0], trim: gownAt(k + 4)[1] }), 0.15);
      for (const x of [-14, 14]) popup(...lanternPiece(4), { x, z: 4 });
      fill({ tufts: 3, bushes: 2, rocks: 2, tuft: '#8a4a2e', bush: '#8a6a3e', bloom: C.cream, rock: '#a8683e' });
    },
    () => { // 10 bow with those who bow: rows of veiled figures in ruku before a wall and mihrab
      reserve(0, 3, 12);
      popup(rectPts(34, 8), flat(C.cream, { mark: 'brick', size: 0.08 }), { x: 0, z: -10, yaw: 0 });
      nested(0, -9.5, 8, 11, [C.terra, C.gold, '#2c7480'], 0.7);
      for (const x of [-12, -6, 6, 12]) arch(x, -9.6, 3, 5, '#2c7480', { yaw: 0 });
      row(6, -12, 12, 0.5, (k) => rukukPiece(4.8, { gown: gownAt(k)[0], trim: gownAt(k)[1] }), 0.15); row(5, -10, 10, 6.6, (k) => rukukPiece(4.8, { gown: gownAt(k + 3)[0], trim: gownAt(k + 3)[1] }), 0.15); row(4, -7, 7, 12.8, (k) => rukukPiece(4.8, { gown: gownAt(k + 1)[0], trim: gownAt(k + 1)[1] }), 0.15);
      fill({ tufts: 3, bushes: 2, rocks: 1, tuft: C.tealD, bush: C.teal, bloom: C.gold, rock: '#4a8a8a' });
    },
    () => { // 11 a life led along a path: olive-lined road to a glowing niche
      reserve(0, 6, 4);
      nested(0, -16, 11, 13, [C.terra, C.cream, '#2c7480'], 0.7);
      for (const [x, z, a] of [[-4, -12, -0.25], [0, -13, 0], [4, -12, 0.25]]) popup(...beamPiece(between(12, 15), 3.6), { x, z, yaw: a });
      for (let k = 0; k < 5; k++) { popup(...olivePiece(between(5, 7)), { x: -8 - (k % 2) * 2, z: 16 - k * 6.4 }); popup(...olivePiece(between(5, 7)), { x: 8 + (k % 2) * 2, z: 14 - k * 6.4 }); }
      for (let k = 0; k < 4; k++) popup(...lanternPiece(2.8), { x: k % 2 ? 4.4 : -4.4, z: 12 - k * 6.4 });
      popup(...figurePiece(4.2, { gown: C.plum, trim: C.gold }), { x: -1, z: 15 }); popup(...dovePiece(3), { x: 4, z: 3 });
      fill({ tufts: 8, bushes: 3, rocks: 3, lilies: 3, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: C.sandD });
    },
    () => { // 12 built on obedience and worship: stone foundations carry a small mosque
      reserve(0, 0, 10);
      popup(rectPts(11.5, 3.8), (P) => { flat('#d6c08e', { mark: 'brick', size: 0.1 })(P); latin('KETAATAN', 1.05, C.terraD, 0.5)(P); }, { x: -6.4, z: 4, yaw: 0 });
      popup(rectPts(11.5, 3.8), (P) => { flat('#cdb784', { mark: 'brick', size: 0.1 })(P); latin('IBADAH', 1.05, C.tealD, 0.5)(P); }, { x: 6.4, z: 4, yaw: 0 });
      for (const [x, z, w] of [[-12, 0.4, 5], [-4, 0.6, 5.5], [4, 0.5, 5], [12, 0.3, 5.5]]) popup(rectPts(w, 2.4), flat('#bda670', { mark: 'brick', size: 0.1 }), { x, z, yaw: 0, delay: 0.1 });
      const mosque = prismFold([[-6, 0], [6, 0], [6, -6], [-6, -6]], { h: 5.5, roof: 'flat', paper: H.paper, seed: 71, print: H.cardOpts(ST[i][0], ST[i][1]), paints: {
        wall: (P) => { flat(C.cream, { mark: 'brick', size: 0.1 })(P); const { box } = P; P.draw((g) => { g.fillStyle = C.tealD; for (const f of [0.14, 0.44, 0.74]) D.rect(g, box.x0 + box.w * f, box.y0 + box.h * 0.15, box.w * 0.12, box.h * 0.55, 0.6); }); }, roof: flat(C.sand) } });
      popup(null, null, { node: mosque, height: 5.5, x: 0, z: -5, yaw: 0, delay: 0.35 });
      H.dome(ST[i][0], ST[i][1] - 10, { r: 4, h: 4.6, n: 7, paint: flat(C.terra, { mark: 'scale', size: 0.1 }), yaw: 0 }).forEach((h2) => add(h2, 0.6));
      for (const x of [-9, 9]) { const t = prismFold([[-1, 0], [1, 0], [1, -2], [-1, -2]], { h: 10, roof: 'pyramid', roofH: 3, paper: H.paper, seed: 75 + x, print: H.cardOpts(ST[i][0] + x, ST[i][1]), paints: { wall: flat(C.cream, { mark: 'brick', size: 0.1 }), roof: flat(C.teal, { mark: 'scale', size: 0.1 }) } }); popup(null, null, { node: t, height: 13, x, z: -9, yaw: 0, delay: 0.8 }); }
      for (const [x, z] of [[-10, 9], [10, 9], [0, 10]]) popup(...lilyPiece(3.4), { x, z, sway: 0.7 });
      fill({ tufts: 8, bushes: 3, rocks: 3, tuft: '#7a9a6a', bush: C.sageD, bloom: C.cream, rock: C.sandD });
    },
    () => { // 13 identity beyond a role: a house, a book, a jar, a lamp, a prayer, many veiled figures and one skyline
      reserve(0, 0, 8);
      const house = prismFold([[-4.5, 0], [4.5, 0], [4.5, -5], [-4.5, -5]], { h: 4.2, roof: 'flat', paper: H.paper, seed: 61, print: H.cardOpts(ST[i][0], ST[i][1]), paints: {
        wall: (P) => { flat(C.cream, { mark: 'brick', size: 0.1 })(P); const { box } = P; P.draw((g) => { g.fillStyle = C.terraD; D.rect(g, box.x0 + box.w * 0.4, box.y0, box.w * 0.2, box.h * 0.6, 0.6); g.fillStyle = '#ffc45a'; D.rect(g, box.x0 + box.w * 0.12, box.y0 + box.h * 0.4, box.w * 0.14, box.h * 0.3, 0.3); D.rect(g, box.x0 + box.w * 0.74, box.y0 + box.h * 0.4, box.w * 0.14, box.h * 0.3, 0.3); }); },
        roof: flat(C.sand, { mark: 'hatch', size: 0.1 }) } });
      popup(null, null, { node: house, height: 4.2, x: -9, z: -5, yaw: 0 });
      popup(...figurePiece(6, { gown: C.rose, trim: C.gold }), { x: -9, z: 1 }); popup(...figurePiece(3.8, { gown: C.sage, trim: C.cream }), { x: -5.4, z: 2.4 });
      popup(...figurePiece(6.2, { gown: C.teal, trim: C.cream }), { x: -1.5, z: 4 }); popup(...bookPiece(5, 3.6), { x: -1.5, z: 8, cross: 'quarter', angle: 130 });
      popup(...figurePiece(6.2, { gown: C.plum, trim: C.gold }), { x: 4.5, z: 4 }); popup(...jarPiece(3.8), { x: 8, z: 4.6 });
      popup(...figurePiece(6.2, { gown: C.terra, trim: C.cream }), { x: 12.5, z: 3 }); popup(...lanternPiece(4.6), { x: 10, z: 6.4 });
      popup(...sujudPiece(6, { gown: '#4f6db0', trim: C.cream }), { x: 3, z: 10.5 });
      const mosque = prismFold([[-4, 0], [4, 0], [4, -4], [-4, -4]], { h: 4, roof: 'flat', paper: H.paper, seed: 81, print: H.cardOpts(ST[i][0], ST[i][1]), paints: { wall: flat(C.cream, { mark: 'brick', size: 0.1 }), roof: flat(C.sand) } });
      popup(null, null, { node: mosque, height: 4, x: 9, z: -9, yaw: 0 }); H.dome(ST[i][0] + 9, ST[i][1] - 12, { r: 3, h: 3.4, n: 6, paint: flat(C.teal, { mark: 'scale', size: 0.1 }), yaw: 0 }).forEach((h2) => add(h2));
      popup(...datePalm(12), { x: -1, z: -9, yaw: 0.1 }); popup(...olivePiece(7.5), { x: 3.5, z: -6 });
      fill({ tufts: 8, bushes: 4, rocks: 3, lilies: 2, tuft: '#7aa0c0', bush: '#6a98b8', bloom: C.cream, rock: C.sandD });
    },
    () => { // 14 dawn: a domed skyline against a rising sun, doves, three lamps of faith, piety and devotion
      reserve(0, -2, 9);
      popup(...sunPiece(6), { x: 0, z: -17 });
      for (const [x, w, h, col] of [[-12, 7, 9, C.terra], [12, 7, 9, C.teal]]) popup(archPts(w, h), flat(col, { mark: 'scale', size: 0.1 }), { x, z: -12, yaw: 0 });
      H.dome(ST[i][0], ST[i][1] - 11, { r: 5, h: 5.6, n: 7, paint: flat(C.tealD, { mark: 'scale', size: 0.1 }), yaw: 0 }).forEach((h2) => add(h2));
      popup(rectPts(15, 5), flat(C.cream, { mark: 'brick', size: 0.1 }), { x: 0, z: -10.2, yaw: 0 });
      for (const x of [-9, 9]) popup(archPts(2.4, 14), flat(C.cream, { mark: 'brick', size: 0.1 }), { x, z: -11, yaw: 0 });
      for (const [x, z, h] of [[-4.6, 2, 3.6], [0, 4.5, 4.4], [4.6, 2, 3.6]]) popup(...lanternPiece(h), { x, z });
      for (const [x, z, h] of [[-8, -2, 3.4], [7, -4, 3], [-3, -5, 2.6], [11, 1, 2.6], [-12, 3, 2.4]]) popup(...dovePiece(h), { x, z, sway: 0.4 });
      popup(...olivePiece(6), { x: -13, z: 6 }); popup(...datePalm(10), { x: 14, z: 5, yaw: -0.15 });
      for (const [x, z] of [[-9, 8], [9, 8], [0, 10]]) popup(...lilyPiece(3.4), { x, z, sway: 0.7 });
      fill({ lilies: 3, tufts: 10, bushes: 4, rocks: 3, tuft: '#c9955c', bush: '#9a8a52', bloom: C.cream, rock: C.sandD });
    },
  ];
  S[i]();
};
for (let i = 0; i < N; i++) buildStation(i);

// ---- camera: a different move in every shot ----------------------------------------------------------------------------
const SHOTS = [ // [target dx, dy, dz, dist, pitch, azim]; a -> b over the shot; l = linear
  { n: 'crane up', a: [0, 2, 0, 34, 24, 0.2], b: [0, 5, -3, 56, 56, -0.1] },
  { n: 'orbit + push', a: [0, 3, -2, 54, 40, 0.65], b: [0, 5, -2, 44, 34, -0.35] },
  { n: 'truck', a: [-11, 4, -3, 38, 34, 0.0], b: [11, 4, -3, 38, 34, 0.0], l: true },
  { n: 'tilt up', a: [0, 2, 3, 38, 26, 0.1], b: [0, 15, -6, 42, 46, 0.1] },
  { n: 'top-down spin', a: [0, 0, 6, 52, 68, 0.0], b: [0, 0, 6, 40, 56, 0.55] },
  { n: 'push in', a: [0, 4, -1, 64, 36, 0.1], b: [0, 4, -1, 34, 32, 0.1] },
  { n: 'low pan', a: [-9, 6, -2, 46, 32, -0.4], b: [9, 6, -2, 46, 32, 0.4], l: true },
  { n: 'pull back', a: [0, 9, -4, 34, 36, 0.0], b: [0, 8, -3, 68, 50, 0.0] },
  { n: 'low dolly in', a: [0, 2, -1, 64, 26, 0.15], b: [0, 2, 4, 26, 30, 0.15] },
  { n: 'lateral rack', a: [-12, 3, 3, 40, 50, 0.35], b: [12, 3, 3, 40, 42, 0.35], l: true },
  { n: 'path arc', a: [0, 2, 12, 44, 42, -0.5], b: [0, 4, -10, 34, 36, 0.5] },
  { n: 'orbit', a: [0, 3, -3, 52, 38, -0.75], b: [0, 4, -3, 46, 46, 0.75] },
  { n: 'crane down', a: [0, 4, 1, 48, 56, 0.0], b: [0, 3, 1, 34, 36, 0.0] },
  { n: 'pull back + rise', a: [0, 3, -2, 28, 22, 0.0], b: [0, 6, -3, 72, 58, 0.0] },
];
const shotAt = (t) => { let s = 0; for (let k = 0; k < N; k++) if (t >= START[k]) s = k; return s; };
const ease = (u) => u * u * (3 - 2 * u);
H.setCameraController((time, dt, ctx) => {
  const s = shotAt(time), sh = SHOTS[s], dur = (START[s + 1] ?? END) - START[s], u0 = Math.min(1, (time - START[s]) / dur), u = sh.l ? u0 : ease(u0);
  const [dx, dy, dz, dist, pitch, az] = sh.a.map((v, k) => v + (sh.b[k] - v) * u);
  const tgt = [ST[s][0] + dx, dy, ST[s][1] + dz];
  ctx.target.set(...tgt);
  ctx.camera.position.set(...polarCameraPos({ target: tgt, azim: az, pitchDeg: pitch, dist, time, drift: 0.12 }));
  ctx.camera.lookAt(ctx.target);
  ctx.fitShadow(ctx.lights, ctx.target);
});
for (let s = 0; s < N; s++) {
  H.cue(START[s], () => H.mixMood(moodOf(WORLD[s].mood)));
  H.cue(Math.max(0.05, START[s] - 1.8), () => { const list = HS[s].slice().sort((a, b) => a.h.order - b.h.order); list.forEach((p, k) => H.fold(p.h, true, p.d + k * 0.018)); });
}
H.start();
