const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const srt = fs.readFileSync('/root/.claude/uploads/2c6c7474-7012-5cc4-aac4-c8ba2d488067/7dcd053d-Daeng_aqil_part_4_fix.srt', 'utf8').trim().split(/\n\s*\n/);
  const ts = (x) => { const [h, m, r] = x.split(':'); const [s, ms] = r.split(','); return +h * 3600 + +m * 60 + +s + +ms / 1000; };
  const cues = srt.map((b) => { const l = b.split('\n'); const [a, e] = l[1].split(' --> '); return { s: ts(a), e: ts(e), t: l.slice(2).join(' ').replace(/[\u200b-\u200f\ufeff\ue000-\uf8ff]/g, '').replace(/\s+/g, ' ').replace(/\s*[\u06d6-\u06dc]/g, '').trim() }; });
  fs.writeFileSync('caps/cues.json', JSON.stringify(cues));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://127.0.0.1:8765/caps.html');
  await p.evaluate(() => document.fonts.load('40px Amiri', 'مريم'));
  for (let i = 0; i < cues.length; i++) {
    await p.evaluate((t) => { const c = document.getElementById('c'); c.textContent = t; c.className = /[؀-ۿ]/.test(t) ? 'ar' : ''; }, cues[i].t);
    await p.screenshot({ path: `caps/c${String(i).padStart(3, '0')}.png`, omitBackground: true });
  }
  await b.close(); console.log(cues.length, 'cues');
})();
