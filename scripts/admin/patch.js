const { chromium } = require('playwright');
const fs = require('fs');
const [,, B, pass, ...files] = process.argv;
(async () => {
  const b = await chromium.launch(); const a = await b.newPage();
  await a.goto(`${B}/signin?next=/admin&need=admin`);
  await a.getByLabel('Email').fill('research@example.com');
  await a.getByLabel('Admin passcode').fill(pass);
  await a.getByRole('button', { name: 'Sign in' }).click();
  await a.getByText('Searches with no exact results').waitFor({ timeout: 60000 });
  for (const f of files) {
    await a.goto(`${B}/admin?tab=import`, { waitUntil: 'networkidle' });
    await a.locator('#import-json').fill(fs.readFileSync(f, 'utf8'));
    await a.getByRole('button', { name: 'Add to approval queue' }).click();
    const st = a.locator('[role=status], [role=alert]').filter({ hasText: /updated|Not found|valid/ }).first();
    await st.waitFor({ timeout: 120000 });
    console.log(f.split('/').pop(), '->', (await st.innerText()).slice(0, 300));
  }
  await b.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
