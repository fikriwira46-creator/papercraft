// usage: node shots.js <outdir> <w> <h> <t1,t2,...>   (serves nothing: expects http://127.0.0.1:8765 serving this folder)
const { chromium } = require('playwright');
(async () => {
  const [out, w, h, ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('pageerror:', String(e).slice(0, 500)));
  p.on('console', (m) => { const t = m.text(); if (/error|warn|build took|papercraft/i.test(t) && !/GPU stall|willReadFrequently/.test(t)) console.log('console:', t.slice(0, 300)); });
  await p.goto(`http://127.0.0.1:8765/index.html?capture&size=${w}x${h}`);
  await p.waitForFunction(() => window.__papercraft && window.__papercraft.ready !== false && window.__papercraft.pieces > 0, null, { timeout: 280000 });
  for (const t of ts.split(',')) {
    const t0 = Date.now();
    await p.evaluate((t) => { const P = window.__papercraft; P.restart(); P.step(t, 30); }, +t);
    await p.waitForTimeout(150);
    await p.screenshot({ timeout: 240000, path: `${out}/t${String(t).padStart(6, '0')}.png` });
    console.log('shot', t, Date.now() - t0, 'ms');
  }
  await b.close();
})();
