const path = require('path');
const { chromium } = require(path.join(process.cwd(), 'dev/.pw/node_modules/playwright'));
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const url = 'http://127.0.0.1:3000/briefs/catl-solid-state-pilot-line';
  const out = [];
  for (const lang of ['zh', 'en']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1100 }, locale: lang === 'zh' ? 'zh-CN' : 'en-US' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.addInitScript(l => localStorage.setItem('cbb:lang', l), lang);
    const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(1500);
    const h1 = await page.locator('h1').first().innerText().catch(() => 'NO H1');
    const imgs = await page.locator('img').count();
    const broken = await page.evaluate(() => Array.from(document.images).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src));
    const file = path.join(process.cwd(), 'dev/shots', `069-review-${lang}.png`);
    await page.screenshot({ path: file, fullPage: true });
    out.push({ lang, status: resp && resp.status(), h1, imgs, broken, errors: errors.slice(0, 5), screenshot: file, title: await page.title() });
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})();
