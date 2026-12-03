const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('http://127.0.0.1:8765/index.html?capture&size=1080x1920');
  await p.waitForFunction(() => window.__papercraft && window.__papercraft.pieces > 0, null, { timeout: 280000 });
  await p.evaluate(() => { window.__papercraft.restart(); window.__papercraft.step(10, 30); });
  const t0 = Date.now();
  for (let i = 0; i < 5; i++) { await p.evaluate(() => window.__papercraft.step(1/30, 30)); const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.95).length); }
  console.log('ms/frame', (Date.now() - t0) / 5);
  const t1 = Date.now(); await p.screenshot({ path: '/tmp/b.png' }); console.log('shot ms', Date.now() - t1);
  await b.close();
})();
