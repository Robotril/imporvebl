const { chromium } = require('playwright');
const B = 'https://potcake.potcake.workers.dev';
(async () => {
  const b = await chromium.launch(); const a = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await a.goto(`${B}/signin?next=/admin&need=admin`);
  await a.getByLabel('Email').fill('research@example.com');
  await a.getByLabel('Admin passcode').fill(process.env.ADMIN_PASSCODE);
  await a.getByRole('button', { name: 'Sign in' }).click();
  await a.getByText('Searches with no exact results').waitFor({ timeout: 30000 });
  let approved = 0;
  for (let i = 0; i < 40; i++) {
    await a.goto(`${B}/admin?tab=queue`, { waitUntil: 'networkidle' });
    const li = a.locator('li', { hasText: 'New listing:' }).filter({ hasText: 'Research import' }).first();
    if (!(await li.count())) break;
    const name = (await li.locator('h2').innerText()).replace('New listing: ', '');
    await li.getByRole('button', { name: 'Approve' }).click();
    await a.waitForLoadState('networkidle'); await a.waitForTimeout(800);
    approved++; console.log('approved:', name);
  }
  await a.goto(`${B}/admin?tab=queue`, { waitUntil: 'networkidle' });
  console.log('total approved:', approved, '| research items still pending:', await a.locator('li', { hasText: 'Research import' }).count());
  await b.close();
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
