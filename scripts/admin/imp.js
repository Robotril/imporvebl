const { chromium } = require('playwright');
const fs = require('fs');
const [,, B, pass, file, approveName] = process.argv;
(async () => {
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await a.goto(`${B}/signin?next=/admin&need=admin`);
  await a.getByLabel('Email').fill('research@example.com');
  await a.getByLabel('Admin passcode').fill(pass);
  await a.getByRole('button', { name: 'Sign in' }).click();
  await a.getByText('Searches with no exact results').waitFor({ timeout: 30000 });
  await a.goto(`${B}/admin?tab=import`, { waitUntil: 'networkidle' });
  await a.locator('#import-json').fill(fs.readFileSync(file, 'utf8'));
  await a.getByRole('button', { name: 'Add to approval queue' }).click();
  await a.locator('[role=status], [role=alert]').filter({ hasText: /queue|valid|Paste/ }).first().waitFor({ timeout: 30000 });
  console.log('import:', await a.locator('[role=status], [role=alert]').filter({ hasText: /queue|valid|Paste/ }).first().innerText());
  await a.goto(`${B}/admin?tab=queue`, { waitUntil: 'networkidle' });
  console.log('queue items:', await a.locator('li', { hasText: 'New listing:' }).count());
  if (approveName) {
    const li = a.locator('li', { hasText: `New listing: ${approveName}` });
    await li.getByRole('button', { name: 'Approve' }).click(); await a.waitForTimeout(1500);
    await a.goto(`${B}/search?q=${encodeURIComponent(approveName)}`, { waitUntil: 'networkidle' });
    const first = (await a.locator('article h3').first().innerText());
    console.log('search top result:', first);
    await a.locator('article h3 a').first().click(); await a.waitForURL(/business/);
    const t = await a.locator('main').innerText();
    console.log('profile has community badge:', /Community listing/.test(t), '| hours note:', /Hours not yet confirmed/.test(t), '| phone:', /242-362-4171/.test(t), '| source:', /Business's own website/.test(t) || 'n/a');
  }
  await b.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
