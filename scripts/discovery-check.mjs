import assert from 'node:assert/strict';

// Exercise the actual visitor journey without sending an enquiry or sharing a file.
export async function checkDiscovery(open, url, checkWidth) {
  const page = await open(390, 844);
  const first = (selector) => page.locator(selector).first();
  const click = (selector) => first(selector).click();
  const pick = (label) =>
    page.locator('.questions label').filter({ hasText: label }).click();
  await click('.hero .btn');
  await pick('Sains dan isu semasa');
  await click('.finder-end .btn');
  await pick('Sudah ada asas');
  await click('.finder-end .btn');
  await pick('Langsung sahaja');
  await click('.finder-end .btn');
  await pick('Ahad');
  await click('.finder-end .btn');
  await first('.finder-conflict').waitFor();
  assert(await first('.finder-end .btn').isDisabled());
  assert.match(await first('.finder-conflict h3').innerText(), /Pakej E/);
  for (const [option, choice] of [
    ['Kekal', /Pakej B.*Ahad.*Langsung/s],
    ['Tukar ke', /Pakej E.*Sabtu.*Langsung/s],
    ['melalui rakaman', /Pakej E.*Sabtu.*Rakaman/s],
  ]) {
    await pick(option);
    assert.match(await first('.finder-result').innerText(), choice);
  }
  await click('.finder-end .btn');
  await first('.weekend').waitFor();
  assert.equal(await page.locator('.mode-guide').count(), 1);
  assert.match(await first('.quick-plan').innerText(), /Pakej E.*Rakaman/);
  await click('.mode-guide summary');
  await checkWidth(page);
  await page.goto(url + '#pakej-topik');
  await first('#cari').fill('tajwid asas');
  assert.equal(await page.locator('.course').count(), 1);
  await first('#pakej-A .subject-btn-title mark').waitFor();
  await click('.learning-guide summary');
  await first('#learning-area').selectOption({ label: 'Sains dan isu semasa' });
  await page
    .locator('.route-body button')
    .filter({ hasText: 'Hadith dan Penemuan Sains' })
    .click();
  const subject = first('.subject-dialog[open]');
  await subject.waitFor();
  assert.match(
    await subject.locator('.learning-goal').innerText(),
    /kesihatan/,
  );
  const href = new URL(
    await subject.locator('.subject-contact').getAttribute('href'),
  );
  assert.equal(href.origin + href.pathname, 'https://wa.me/60133422995');
  assert.match(
    href.searchParams.get('text'),
    /Hadith dan Penemuan Sains.*Pakej E/,
  );
  await click('.subject-staff summary');
  await checkWidth(page);
  await click('.subject-staff a');
  await first('.past-schedule').waitFor();
  assert.match(page.url(), /#jadual-2026\//);
  await page.goto(url + '#banding-D-F');
  const pair = page.locator('.compare select');
  await pair.first().waitFor();
  assert.deepEqual(
    await pair.evaluateAll((nodes) => nodes.map((n) => n.value)),
    ['D', 'F'],
  );
  await pair.last().selectOption('C');
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'share', {
      value: async (data) => {
        window.sharedPair = data.url;
      },
    }),
  );
  await click('.compare .share-link button');
  assert.equal(
    await page.evaluate(() => window.sharedPair),
    url + '#banding-D-C',
  );
  assert.equal(await page.locator('.options [aria-pressed=true]').count(), 1);
  await click('.options button');
  assert.match(
    await first('.fee-summary .warning').innerText(),
    /Pakej A secara langsung.*Pakej E melalui rakaman/,
  );
  await click('.registration-checklist summary');
  await first('.registration-checklist input').check();
  assert.match(
    await first('.registration-checklist [role=status]').innerText(),
    /^1 daripada/,
  );
  await page.locator('#pilihan input[type=radio]').last().check();
  await click('.registration-checklist summary');
  assert.equal(
    await page.locator('.registration-checklist :checked').count(),
    0,
  );
  assert.match(await first('.registration-checklist').innerText(), /ansuran/);
  await first('#faq-query').fill('email spam');
  assert.equal(await page.locator('#soalan-lazim details').count(), 1);
  await page
    .locator('.categories button')
    .filter({ hasText: 'Kelas dan nota' })
    .click();
  await page.locator('#soalan-lazim').getByText('Set semula carian').click();
  assert.equal(await first('#faq-query').inputValue(), '');
  await checkWidth(page);
  await page.close();
  console.log(
    'Passed search, subject enquiry, lecturer history, schedule alternatives, comparison sharing, checklist and FAQ filters.',
  );
}
