const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2000, height: 1000 }, deviceScaleFactor: 1 });
  await p.goto('file:///home/user/papercraft/maryam/storyboard/storyboard.html');
  await p.waitForTimeout(500);
  await p.screenshot({ path: '/home/user/papercraft/maryam/storyboard/storyboard_sheet.png', fullPage: true });
  for (let i = 1; i <= 13; i++) {
    await p.locator('#p' + i).screenshot({ path: `/home/user/papercraft/maryam/storyboard/panel_${String(i).padStart(2, '0')}.png` });
  }
  await b.close();
})();
