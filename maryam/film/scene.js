// Sayyidah Maryam - Part 1: thirteen pop-up dioramas on one printed sheet, a macro camera that cuts between them.
// Maryam is never drawn with a face: veiled silhouettes from behind, lilies, mihrab, light and calligraphy.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { polarCameraPos } from 'papercraft/lib/paper-motion.js';
import { createHarness, MOODS } from './harness.js';

await document.fonts.load('40px Amiri', 'مريم').catch(() => {});

// ---- palette derived from the brief: night indigo -> mihrab teal -> lily cream and gold -> dawn peach ----------------
const C = {
  night: '#232d63', night2: '#3a4a8c', dusk: '#5a4f93', teal: '#2f8082', tealD: '#1f5a60', cream: '#f4e8c8', creamD: '#e3d0a4',
  gold: '#e9b43f', goldD: '#c98a22', rose: '#dc93a8', roseD: '#b66683', terra: '#cb6240', terraD: '#9c4630', plum: '#6d4d8c', plumD: '#4c3366',
  sage: '#86a66f', sageD: '#5a7e52', sand: '#e6c590', sandD: '#c9a468', peach: '#f2b98b', sky: '#9cb9e0', ink: '#3a2a2a', wood: '#a86c3e',
};
const D = P2.draw2, { shade, mix } = P2;
const STATION_XS = [-66, -22, 22, 66], STATION_ZS = [-66, -22, 22, 66];
const ST = Array.from({ length: 13 }, (_, i) => [STATION_XS[i % 4], STATION_ZS[Math.floor(i / 4)]]);
const START = [0, 4.8, 13.8, 18.8, 26.0, 35.5, 41.8, 49.4, 53.0, 59.0, 64.5, 72.8, 84.0], END = 103.1;
// ground colour, accent mark colours, mood and camera per shot
const WORLD = [
  { g: '#2c3670', m: ['#f3e3a8', '#8e9ed8'], mood: 'night' }, { g: '#2d3a78', m: ['#f3d98c', '#9aa8e0'], mood: 'night' },
  { g: '#3d8a86', m: ['#f4e8c8', '#bfe0d2'], mood: 'day' }, { g: '#e8c797', m: ['#c9a468', '#f6e2bd'], mood: 'golden' },
  { g: '#3b3377', m: ['#f3d98c', '#a79ce0'], mood: 'night' }, { g: '#d9a0b4', m: ['#f9dfe6', '#b66683'], mood: 'golden' },
  { g: '#2a6a72', m: ['#f4d98c', '#8fcfc8'], mood: 'dusk' }, { g: '#8fb383', m: ['#f4f0d6', '#5a7e52'], mood: 'day' },
  { g: '#3d57a0', m: ['#fbe9b0', '#a9c3ee'], mood: 'dusk' }, { g: '#27306a', m: ['#f3d98c', '#8e9ed8'], mood: 'night' },
  { g: '#2a6a72', m: ['#f4d98c', '#8fcfc8'], mood: 'dusk' }, { g: '#f0d9a0', m: ['#fff6da', '#e3b04f'], mood: 'golden' },
  { g: '#f1bf92', m: ['#fff0d0', '#cf8a5c'], mood: 'golden' },
];
const FAR = '#4c5c8a';
const hazeFor = { night: '#1a2358', dusk: '#3a4a86', golden: '#f0c690', day: '#e8d9b0' };
const moodOf = (n) => {
  if (n === 'day') return 'day';
  const m = MOODS[n];
  return { ...m, post: { ...m.post, haze: hazeFor[n], hazeAmount: n === 'golden' ? 0.25 : 0.5 } };
};

const H = createHarness({ ground: FAR, stock: '#f7f0e2', autoOpen: false, roam: true, crossTurn: 40, bounds: { x0: -100, x1: 100, z0: -100, z1: 100 },
  view: { pitch: 47, dist: 40, target: [ST[0][0], 1.5, ST[0][1]] }, light: { leak: '#4a3a78' }, flapVoicing: null });
let rnd = P2.rng(2026);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const HS = ST.map(() => []);                       // per station: pieces to raise: { h, d }
let cur = 0;
const add = (h, d = 0) => { HS[cur].push({ h, d }); return h; };
const popup = (pts, paint, o = {}) => add(H.popup(pts, paint, { ...o, yaw: o.yaw ?? (o.cross === true ? 0.45 : 0), x: ST[cur][0] + (o.x || 0), z: ST[cur][1] + (o.z || 0) }), o.delay || 0);

// ---- 2. printed ground: one torn coloured sheet per station, washes and its own marks -------------------------------
H.printGround(({ g, X, Z, rnd: r, ppu, torn }) => {
  [40, 27].forEach((R0, pass) => ST.forEach(([sx, sz], i) => {
    const W = WORLD[i], blob = [];
    if (pass === 0) { for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, rr = R0 + Math.sin(a * 3 + i) * 2.4; blob.push([sx + Math.cos(a) * rr, sz + Math.sin(a) * rr]); } torn(blob, shade(W.g, 0.04), 'rgba(250,240,220,0.35)'); return; }
    for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, rr = R0 + Math.sin(a * 3 + i) * 2.4 + Math.sin(a * 7 + i * 2) * 1.0; blob.push([sx + Math.cos(a) * rr, sz + Math.sin(a) * rr]); }
    torn(blob, W.g, 'rgba(250,240,220,0.45)');
    for (let k = 0; k < 140; k++) {                                         // watercolour blotches in two tints
      const a = r() * 6.283, d = Math.sqrt(r()) * 30, x = X(sx + Math.cos(a) * d), z = Z(sz + Math.sin(a) * d), rad = (2 + r() * 6) * ppu;
      const col = r() < 0.5 ? shade(W.g, 0.1) : shade(W.g, -0.1), gr = g.createRadialGradient(x, z, 0, x, z, rad);
      gr.addColorStop(0, P2.rgba(col, 0.32)); gr.addColorStop(0.8, P2.rgba(col, 0.2)); gr.addColorStop(1, P2.rgba(col, 0));
      g.fillStyle = gr; g.fillRect(x - rad, z - rad, rad * 2, rad * 2);
    }
    for (let k = 0; k < 420; k++) {                                        // printed marks, gathered in drifts
      const a = r() * 6.283, d = Math.sqrt(r()) * 29, x = X(sx + Math.cos(a) * d), z = Z(sz + Math.sin(a) * d), s = (0.12 + r() * 0.22) * ppu;
      g.fillStyle = P2.rgba(W.m[k % 2], 0.5 + r() * 0.3);
      if (i === 0 || i === 1 || i === 4 || i === 9) {                      // night: little four-point sparkles
        g.beginPath(); g.moveTo(x, z - s * 1.6); g.lineTo(x + s * 0.4, z - s * 0.4); g.lineTo(x + s * 1.6, z); g.lineTo(x + s * 0.4, z + s * 0.4); g.lineTo(x, z + s * 1.6); g.lineTo(x - s * 0.4, z + s * 0.4); g.lineTo(x - s * 1.6, z); g.lineTo(x - s * 0.4, z - s * 0.4); g.closePath(); g.fill();
      } else if (i === 3) { g.beginPath(); g.ellipse(x, z, s * 2.2, s * 0.5, 0, 0, 7); g.fill(); }  // sand ripples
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
const buildStation = (i) => {
  cur = i; rnd = P2.rng(500 + i * 17);
  const S = [
    () => { // 1 night: an open book, falling paper stars, a crescent
      reserve(0, 0, 6); book(0, 2, 9, 5.8);
      popup(...moonPiece(3.4), { x: 6, z: -8 }); popup(...moonPiece(2.2), { x: -9, z: -11 });
      for (const [x, z] of [[-5, -6], [4, -3], [9, 4], [-9, 3], [-3, 9], [2, -12], [7, -11]]) popup(...starPiece(between(2.6, 4.4), pick([C.gold, C.cream])), { x, z, sway: 0.5 });
      fill({ stars: 10, tufts: 8, bushes: 3, rocks: 2, tuft: '#4a5aa0', bush: '#4a5f9a', bloom: C.gold, rock: '#5a68a8' });
    },
    () => { // 2 a book stands up, light rises, the first lilies
      reserve(0, 0, 6); book(0, 0, 10, 6.4, 120);
      for (const [x, z, a] of [[-4, -4, -0.5], [0, -5, 0], [4, -4, 0.5]]) { const b = beamPiece(between(12, 15), 4); popup(...b, { x, z, yaw: a }); }
      for (const [x, z] of [[-7, 3], [7, 4], [-4, 7], [4, 8], [0, 10]]) popup(...lilyPiece(between(3, 4.2)), { x, z, sway: 0.7 });
      fill({ stars: 12, lilies: 4, tufts: 8, bushes: 3, rocks: 2, tuft: '#4a5aa0', bush: '#4a6a9a', bloom: C.gold, rock: '#5a68a8' });
    },
    () => { // 3 the lily and the title arch
      reserve(0, 0, 6); popup(archPts(8, 9.5), (P) => { flat(C.cream, { mark: 'brick', size: 0.08 })(P); }, { x: 0, z: -7, yaw: 0 });
      popup(archPts(6.4, 8.2), arabic('مريم', 4.4, C.gold, 0.46), { x: 0, z: -6.4, yaw: 0 });
      popup(...lilyPiece(9), { x: 0, z: 7, sway: 0.4 });
      for (const [x, z] of [[-8, 6], [8, 5], [-6, -2], [7, -1], [-10, -6], [10, -7]]) popup(...lilyPiece(between(3, 4.4)), { x, z, sway: 0.7 });
      fill({ lilies: 8, buds: 3, tufts: 10, bushes: 4, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: C.creamD });
    },
    () => { // 4 the house of Imran: a flat-roofed home, a dome, palms, two veiled figures
      reserve(0, -2, 8);
      const house = prismFold([[-4.5, 0], [4.5, 0], [4.5, -5], [-4.5, -5]], { h: 4.4, roof: 'flat', paper: H.paper, seed: 41, print: H.cardOpts(ST[i][0], ST[i][1]), paints: {
        wall: (P) => { flat(C.cream, { mark: 'brick', size: 0.1 })(P); const { box } = P; P.draw((g) => { g.fillStyle = C.terraD; D.rect(g, box.x0 + box.w * 0.4, box.y0, box.w * 0.2, box.h * 0.6, 0.6); g.fillStyle = '#ffc45a'; D.rect(g, box.x0 + box.w * 0.12, box.y0 + box.h * 0.4, box.w * 0.14, box.h * 0.3, 0.3); D.rect(g, box.x0 + box.w * 0.74, box.y0 + box.h * 0.4, box.w * 0.14, box.h * 0.3, 0.3); }); },
        roof: flat(C.sand, { mark: 'hatch', size: 0.1 }) } });
      popup(null, null, { node: house, height: 4.4, x: 0, z: -3, yaw: 0 });
      H.dome(ST[i][0] - 7.5, ST[i][1] - 5, { r: 3.2, h: 3.4, n: 5, paint: flat(C.terra, { mark: 'scale', size: 0.1 }), yaw: 0 }).forEach((h2) => add(h2));
      for (const [x, z, h] of [[9, -4, 10], [-11, -2, 8.5], [11, 4, 7]]) popup(...palmPiece(h), { x, z, cross: true, sway: 0.5 });
      popup(...figurePiece(3.8, { gown: C.plum }), { x: 3, z: 6 }); popup(...figurePiece(3.4, { gown: C.teal, trim: C.cream }), { x: 6.2, z: 7.4 });
      popup(...jarPiece(2.6), { x: -4, z: 5 }); popup(...jarPiece(2.0), { x: -6, z: 6.4 });
      fill({ tufts: 10, bushes: 5, rocks: 4, tuft: C.sageD, bush: C.sageD, bloom: C.cream, rock: C.sandD });
    },
    () => { // 5 the vow: a lantern light on a stone, a veiled mother, the moon
      reserve(0, 0, 6); popup(...moonPiece(4), { x: 5, z: -10 }); popup(...lanternPiece(5), { x: 0, z: -1 });
      popup(...rockPiece(5, '#6a5aa0'), { x: 0, z: 0.5 });
      popup(...figurePiece(4.2, { gown: C.rose, trim: C.gold, veil: '#e7a9bb' }), { x: -5, z: 3 });
      for (const [x, z] of [[-7, -5], [6, 5], [-3, -9], [9, -4], [-9, 6]]) popup(...starPiece(between(2.4, 3.8)), { x, z, sway: 0.5 });
      fill({ stars: 9, tufts: 8, bushes: 3, rocks: 2, buds: 3, tuft: '#5a4f98', bush: '#6a5aa0', bloom: C.gold, rock: '#6a5aa0' });
    },
    () => { // 6 protection: a cradle under nested arches of light
      reserve(0, 0, 6);
      H.stack(ST[i][0], ST[i][1] - 7, [[15, 16, '#fbe7b0'], [12.2, 14, '#fcefc6'], [9.4, 12, '#fff6dc']].map(([w, h, c], k) => ({ pts: archPts(w, h), paint: flat(c), d: k * 0.7 })), { yaw: 0 }).forEach((h2) => add(h2));
      popup(...cradlePiece(11), { x: 0, z: 2 }); popup(...lilyPiece(5), { x: 6.5, z: 3 }); popup(...figurePiece(4.2, { gown: C.plum }), { x: -7, z: 6 });
      popup(...figurePiece(3.8, { gown: C.teal, trim: C.cream }), { x: 9, z: 7 });
      fill({ tufts: 10, bushes: 4, lilies: 3, buds: 3, tuft: '#9a6a82', bush: C.sage, bloom: C.cream, rock: C.sandD });
    },
    () => { // 7 the mihrab of Zakariya: nested arches, a hanging lamp, a veiled figure at prayer, a rug
      reserve(0, 0, 8); nested(0, -9, 12, 14, [C.terra, C.cream, '#2c7480'], 0.8);
      popup(...lanternPiece(5.4), { x: 0, z: -2.5 }); H.lamp(ST[i][0], 4, ST[i][1] - 2, 1.4);
      popup(...figurePiece(5, { gown: C.plum }), { x: 0, z: 2.5 });
      for (const [x, z] of [[-8, -4], [8, -4]]) popup(archPts(2.4, 12), flat(C.cream, { mark: 'brick', size: 0.1 }), { x, z, yaw: 0 });
      for (const [x, z] of [[-4, 7], [5, 8]]) popup(...lanternPiece(2.6), { x, z });
      fill({ tufts: 8, bushes: 3, rocks: 3, tuft: C.tealD, bush: C.teal, bloom: C.gold, rock: '#4a8a8a' });
    },
    () => { // 8 purity: a walled garden of closed buds, a gate
      reserve(0, -4, 8); popup(archPts(12, 6.5).map(([x, y]) => [x, y * 0.55 + 0]), flat(C.cream, { mark: 'brick', size: 0.08 }), { x: 0, z: -9, yaw: 0 });
      popup(archPts(3.6, 6), flat(C.terraD, { mark: 'hatch', size: 0.1 }), { x: 0, z: -8.5, yaw: 0 });
      for (const [x, z] of [[-6, -7], [6, -7]]) popup(archPts(2, 9), flat(C.cream, { mark: 'brick', size: 0.08 }), { x, z, yaw: 0 });
      for (let k = 0; k < 12; k++) popup(...budPiece(between(2.6, 4)), { x: -8 + k * 1.5 + between(-0.4, 0.4), z: between(-1, 8), sway: 0.5 });
      for (const [x, z] of [[-9, 8], [9, 7]]) popup(...budPiece(4.6), { x: x * 0.8, z, sway: 0.5 });
      fill({ buds: 8, tufts: 10, bushes: 5, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: C.sandD });
    },
    () => { // 9 light from heaven: layered clouds and beams on one small lily
      reserve(0, 2, 5);
      H.stack(ST[i][0] - 2, ST[i][1] - 10, [0, 1, 2].map((k) => ({ pts: cloudPts(18 - k * 3, 6 - k * 0.6), paint: flat(mix('#dfe7f7', '#a9b8de', k * 0.35)), d: k * 0.9, dx: k * 2 })), { yaw: 0 }).forEach((h2) => add(h2));
      for (const [x, z, a] of [[-5, -6, -0.35], [-2, -7, -0.1], [1, -7, 0.1], [4, -6, 0.35]]) popup(...beamPiece(between(13, 17), 4.2), { x, z, yaw: a });
      popup(...lilyPiece(3.6), { x: 0, z: 3 }); popup(...cloudPts && [cloudPts(9, 3), flat('#eef2fb')], { x: 8, z: -2 });
      fill({ stars: 6, lilies: 3, buds: 3, tufts: 8, bushes: 3, tuft: '#4a63a8', bush: '#4a6aa8', bloom: C.cream, rock: '#6a7ac0' });
    },
    () => { // 10 QS Ali Imran 42: the arch plaque with the bismillah
      reserve(0, 0, 8);
      nested(0, -6, 12, 14, [C.cream, C.gold, C.night2], 0.7, (P) => { flat(C.night2)(P); arabic('بِسْمِ ٱللَّهِ', 1.7, C.cream, 0.8)(P); arabic('ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 1.7, C.cream, 0.6)(P); latin('QS. Ali ‘Imran : 42', 0.7, C.gold, 0.33, 700)(P); });
      for (const [x, z] of [[-8, 3], [8, 3], [-5, 8], [5, 9]]) popup(...lilyPiece(between(3, 4)), { x, z, sway: 0.7 });
      for (const [x, z] of [[-7, -5], [7, -5], [0, 7]]) popup(...starPiece(3.2), { x, z, sway: 0.5 });
      fill({ stars: 10, tufts: 8, bushes: 3, rocks: 2, tuft: '#3a4a90', bush: '#4a5f9a', bloom: C.gold, rock: '#5a68a8' });
    },
    () => { // 11 the verse in calligraphy
      reserve(0, 0, 9);
      nested(0, -7, 14, 17, [C.cream, C.terra, '#1f5963'], 0.7, (P) => { flat('#1f5963')(P); ['يٰمَرْيَمُ اِنَّ اللّٰهَ', 'اصْطَفٰىكِ وَطَهَّرَكِ', 'وَاصْطَفٰىكِ عَلٰى', 'نِسَاۤءِ الْعٰلَمِيْنَ'].forEach((l, k) => arabic(l, 1.85, k === 3 ? C.gold : C.cream, 0.78 - k * 0.17)(P)); });
      for (const [x, z] of [[-8, 4], [8, 4], [-5, 8], [5, 8], [0, 10]]) popup(...lilyPiece(between(3, 4.2)), { x, z, sway: 0.7 });
      fill({ stars: 8, lilies: 4, tufts: 8, bushes: 3, tuft: C.tealD, bush: C.teal, bloom: C.gold, rock: '#4a8a8a' });
    },
    () => { // 12 chosen above all: one golden lily over rows of white lilies
      reserve(0, 0, 4);
      popup(...lilyPiece(10, { petal: C.gold, petal2: '#f0c860', centre: C.terra }), { x: 0, z: -4, sway: 0.4 });
      for (let row = 0; row < 3; row++) for (let k = 0; k < 7 - row; k++) popup(...lilyPiece(between(3.6, 4.6) - row * 0.5), { x: -9 + k * (18 / (6 - row)) + between(-0.5, 0.5), z: 2 + row * 4, sway: 0.7 });
      fill({ buds: 6, lilies: 4, tufts: 8, bushes: 3, tuft: C.sageD, bush: C.sage, bloom: C.cream, rock: C.sandD });
    },
    () => { // 13 dawn over a mosque: iman, kesucian, takwa
      reserve(0, -4, 10);
      const mosque = prismFold([[-6, 0], [6, 0], [6, -6], [-6, -6]], { h: 5, roof: 'flat', paper: H.paper, seed: 91, print: H.cardOpts(ST[i][0], ST[i][1]), paints: {
        wall: (P) => { flat(C.cream, { mark: 'brick', size: 0.1 })(P); const { box } = P; P.draw((g) => { g.fillStyle = C.tealD; for (const f of [0.14, 0.44, 0.74]) D.rect(g, box.x0 + box.w * f, box.y0 + box.h * 0.15, box.w * 0.12, box.h * 0.55, 0.6); }); },
        roof: flat(C.sand) } });
      popup(null, null, { node: mosque, height: 5, x: 0, z: -4, yaw: 0 });
      H.dome(ST[i][0], ST[i][1] - 9, { r: 4, h: 4.6, n: 7, paint: flat(C.teal, { mark: 'scale', size: 0.1 }), yaw: 0 }).forEach((h2) => add(h2));
      for (const x of [-8, 8]) { const t = prismFold([[-1, 0], [1, 0], [1, -2], [-1, -2]], { h: 11, roof: 'pyramid', roofH: 3, paper: H.paper, seed: 93 + x, print: H.cardOpts(ST[i][0] + x, ST[i][1]), paints: { wall: flat(C.cream, { mark: 'brick', size: 0.1 }), roof: flat(C.terra, { mark: 'scale', size: 0.1 }) } }); popup(null, null, { node: t, height: 14, x, z: -8, yaw: 0 }); }
      popup((() => { const R = 5.5, pts = []; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = k % 2 ? R * 0.78 : R * 1.02; pts.push([Math.sin(a) * r, R * 1.1 + Math.cos(a) * r]); } return pts; })(), (P) => {
        const { box } = P, cx = (box.x0 + box.x1) / 2, cy = box.y0 + box.h / 2;
        P.gradient('#f6c555', '#e9a935', 0.3); P.felt(0.5);
        P.layer((g) => { g.beginPath(); g.arc(cx, cy, box.w * 0.34, 0, 7); g.fill(); }, '#fadb7c', { rim: 0.8 });
        P.layer((g) => { g.beginPath(); g.arc(cx, cy, box.w * 0.22, 0, 7); g.fill(); }, '#fff0b8', { rim: 0.8 });
        P.innerShade('#a8601a', { alpha: 0.3, blurPx: 10 }); }, { x: 0, z: -15 });
      [['IMAN', -6.6, 3, '#a8431f'], ['KESUCIAN', 0, 3.6, '#17525a'], ['TAKWA', 6.6, 3, '#4c2f6e']].forEach(([w, x, z, col]) => popup(archPts(w.length > 6 ? 8 : 5, 5), (P) => { flat(C.cream)(P); latin(w, w.length > 6 ? 1.2 : 1.3, col, 0.4)(P); }, { x, z, yaw: 0 }));
      for (const [x, z] of [[-9, 7], [9, 9]]) popup(...lilyPiece(3.4), { x, z, sway: 0.7 });
      fill({ lilies: 3, tufts: 10, bushes: 5, rocks: 3, tuft: '#6a8a5a', bush: C.sageD, bloom: C.cream, rock: C.sandD });
    },
  ];
  S[i]();
};
for (let i = 0; i < 13; i++) buildStation(i);

// ---- 5. camera: a macro dolly in every shot, cut on the SRT ---------------------------------------------------------
const SHOT = [  // [target dx, dy, dz, dist, pitch, azim]
  [0, 2, 0, 56, 46, 0.0], [0, 2.5, -1, 54, 44, -0.15], [0, 4, -2, 50, 45, 0.1], [0, 2, -1, 59, 48, -0.12], [0, 2, 0, 50, 46, 0.1], [0, 3, -3, 66, 44, 0.0],
  [0, 3.5, -4, 54, 45, 0.08], [0, 2, 1, 56, 47, -0.1], [0, 3, -2, 56, 44, 0.0], [0, 3.5, -3, 54, 44, 0.06], [0, 4, -4, 56, 44, 0.0], [0, 3.5, 1, 54, 46, -0.08], [0, 3, 0, 62, 44, 0.05],
];
const shotAt = (t) => { let s = 0; for (let k = 0; k < 13; k++) if (t >= START[k]) s = k; return s; };
H.setCameraController((time, dt, ctx) => {
  const s = shotAt(time), [dx, dy, dz, dist, pitch, az] = SHOT[s], dur = (START[s + 1] ?? END) - START[s], u = Math.min(1, (time - START[s]) / dur);
  const tgt = [ST[s][0] + dx, dy, ST[s][1] + dz];
  ctx.target.set(...tgt);
  ctx.camera.position.set(...polarCameraPos({ target: tgt, azim: az + (s % 2 ? -0.1 : 0.1) * u, pitchDeg: pitch - 2 * u, dist: dist * (1 - 0.1 * u), time, drift: 0.15 }));
  ctx.camera.lookAt(ctx.target);
  ctx.fitShadow(ctx.lights, ctx.target);
});
for (let s = 0; s < 13; s++) {
  H.cue(START[s], () => H.mixMood(moodOf(WORLD[s].mood)));
  H.cue(START[s] + (s === 10 ? -0.9 : 0.25), () => { const list = HS[s].slice().sort((a, b) => a.h.order - b.h.order); list.forEach((p, k) => H.fold(p.h, true, k * 0.018)); });
}
H.start();
