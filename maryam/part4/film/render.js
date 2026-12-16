// node render.js <outdir> <fps> <from> <to>   frames [from,to) rendered on the fixed clock, JPEG q0.95
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [out, fpsS, fromS, toS] = process.argv.slice(2), fps = +fpsS, from = +fromS, to = +toS;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 300)));
  await p.goto('http://127.0.0.1:8765/index.html?capture&size=1080x1920');
  await p.waitForFunction(() => window.__papercraft && window.__papercraft.pieces > 0, null, { timeout: 280000 });
  await p.evaluate(([f, fps]) => { const P = window.__papercraft; P.restart(); if (f > 0) P.step(f / fps, fps); }, [from, fps]);
  for (let f = from; f < to; f++) {
    const file = `${out}/f${String(f).padStart(5, '0')}.jpg`;
    if (!fs.existsSync(file)) {
      const d = await p.evaluate((fps) => { const P = window.__papercraft; P.step(1 / fps, fps); return document.querySelector('canvas').toDataURL('image/jpeg', 0.95); }, fps);
      fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64'));
    } else await p.evaluate((fps) => window.__papercraft.step(1 / fps, fps), fps);
    if ((f - from) % 25 === 0) console.log('frame', f, new Date().toISOString().slice(11, 19));
  }
  await b.close();
})();
