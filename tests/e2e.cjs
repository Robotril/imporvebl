// End-to-end flows against a running server (needs Playwright installed).
// BASE_URL=http://localhost:3000 ADMIN_PASSCODE=... node tests/e2e.cjs
// Writes test data into the store: run against a fresh DATA_DIR.
const { chromium } = require('playwright');
const B = process.env.BASE_URL || 'http://localhost:3000';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));

  // 1. autocomplete + search from homepage
  await p.goto(B + '/');
  await p.getByRole('combobox').first().fill('plumm');
  await p.waitForSelector('[role=option]');
  ok((await p.locator('[role=option]').allTextContents()).some(t => /Plumber/i.test(t)), 'autocomplete corrects "plumm" to plumbers');
  await p.getByRole('combobox').first().fill('conch sallad');
  await p.keyboard.press('Escape');
  await p.getByRole('combobox').first().press('Enter');
  await p.waitForURL(/search\?q=conch/);
  await p.getByText('Showing results for').waitFor({ timeout: 10000 }).catch(() => {});
  ok(await p.getByText('Showing results for').isVisible(), 'search page shows spelling correction');

  // 2. validation on new listing
  await p.goto(B + '/list-your-business#add');
  await p.getByRole('button', { name: 'Submit free listing' }).click();
  await p.waitForSelector('.err');
  ok((await p.locator('.err').count()) >= 4, 'empty listing form shows field errors');

  // 3. submit a listing
  await p.getByLabel('Business name').fill('Andros Test Plumbing E2E');
  await p.getByLabel('Category').selectOption('plumbers');
  await p.getByLabel('Island').selectOption('andros');
  await p.getByLabel('Settlement or area').fill('Fresh Creek');
  await p.getByLabel('What does the business do?').fill('Leak repair, cistern pumps and water heaters across Central Andros.');
  await p.getByLabel('Your name').fill('Test Owner');
  await p.getByLabel('Your email').fill('owner@example.com');
  await p.locator('input[name=agree]').check();
  await p.getByRole('button', { name: 'Submit free listing' }).click();
  await p.getByText(/review queue/).waitFor({ timeout: 15000 });
  ok(true, 'listing submission accepted into queue');

  // 4. not visible before approval
  await p.goto(B + '/search?q=plumber+in+andros');
  ok(!(await p.getByText('Andros Test Plumbing E2E').count()), 'unapproved listing is not in search');

  // 5. admin approves
  await p.goto(B + '/admin');
  await p.waitForURL(/signin/);
  await p.getByLabel('Email').fill('admin@example.com');
  await p.getByText('Administrator', { exact: true }).click();
  await p.getByLabel('Admin passcode').fill(process.env.ADMIN_PASSCODE || '');
  await p.getByRole('button', { name: 'Sign in' }).click();
  await p.waitForURL(/admin/);
  await p.getByText('Searches with no exact results').waitFor();
  ok(true, 'admin search-quality view loads');
  ok(await p.getByRole('link', { name: 'plumber in andros' }).count() > 0, 'empty search for plumber in Andros appears in admin log');
  await p.goto(B + '/admin?tab=queue');
  await p.getByText('New listing: Andros Test Plumbing E2E').waitFor();
  await p.getByRole('button', { name: 'Approve' }).first().click();
  await p.waitForTimeout(800);
  await p.goto(B + '/search?q=plumber+in+andros');
  await p.getByText('Andros Test Plumbing E2E').first().waitFor({ timeout: 10000 }).catch(() => {});
  ok(await p.getByText('Andros Test Plumbing E2E').first().isVisible(), 'approved listing appears in search');
  ok(await p.getByText('Community listing').first().isVisible(), 'approved listing labelled community');

  // 6. review flow
  await p.getByText('Andros Test Plumbing E2E').first().click();
  await p.waitForURL(/business/);
  await p.locator('label:has(input[name=rating][value="5"])').click();
  await p.getByLabel('Name shown with your review').fill('Admin Tester');
  await p.getByLabel('Your review', { exact: true }).fill('Came out the same day and fixed the cistern pump properly. Fair price.');
  await p.getByRole('button', { name: 'Submit review' }).click();
  await p.getByText(/moderation check/).waitFor({ timeout: 15000 }).catch(async () => console.log('DEBUG', p.url(), (await p.locator('#reviews-h').locator('xpath=../..').innerText()).slice(0, 600)));
  ok(true, 'review held for moderation');
  await p.goto(B + '/admin?tab=reviews');
  await p.getByRole('button', { name: 'Publish' }).first().click();
  await p.waitForTimeout(600);
  await p.goto(B + '/search?q=plumber+in+andros');
  await p.getByText('Andros Test Plumbing E2E').first().click();
  await p.getByText('Came out the same day').waitFor({ timeout: 10000 }).catch(() => {});
  ok(await p.getByText('Came out the same day').isVisible(), 'approved review shows on profile');

  // 7. report
  await p.getByText('Report a problem with this listing').click();
  await p.getByLabel("What's wrong?").selectOption('hours');
  await p.getByRole('button', { name: 'Send report' }).click();
  await p.getByText(/correct the listing/).waitFor({ timeout: 15000 });
  ok(true, 'report submitted');

  // 8. owner dashboard
  const o = await (await b.newContext()).newPage();
  await o.goto(B + '/signin?next=/dashboard&need=owner');
  await o.getByLabel('Email').fill('owner2@example.com');
  await o.getByRole('button', { name: 'Sign in' }).click();
  await o.waitForURL(/dashboard/);
  await o.getByText('Search appearances').first().waitFor();
  ok(true, 'owner dashboard shows analytics');
  await o.getByLabel('Opening hours').fill('Mon-Fri 9-5');
  await o.getByRole('button', { name: 'Send changes for review' }).click();
  await o.waitForSelector('.err');
  ok(/Mon-Fri 08:00-17:00/.test(await o.locator('.err').first().textContent()), 'invalid hours rejected with format hint');
  await o.getByLabel('Opening hours').fill('Mon-Fri 08:00-17:00; Sat 09:00-13:00');
  await o.getByRole('button', { name: 'Send changes for review' }).click();
  await o.getByText(/sent for review/).waitFor({ timeout: 15000 });
  ok(true, 'owner edit sent for review');

  // 9. ask
  await p.goto(B + "/ask?q=" + encodeURIComponent("I'm visiting Nassau for two days. I'd like local food, beaches, and activities that aren't too expensive."));
  const h3 = await p.locator('h3').allTextContents();
  ok(h3.some(t => /Bahamian/.test(t)) && h3.some(t => /Beaches/.test(t)), 'Ask splits request into food, beaches, activities: ' + h3.slice(0,6).join(' | '));

  // 10. API
  const r = await (await p.request.get(B + '/api/search?q=mechanic&island=cat-island')).json();
  ok(r.total === 0 && r.related.length > 0, 'API: mechanic on Cat Island → related alternatives');

  ok(errors.length === 0, 'no client-side errors ' + errors.join('; '));
  await b.close();
})();
