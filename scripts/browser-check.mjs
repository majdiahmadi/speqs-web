import { checkMotion } from './motion-check.mjs';
import { checkDiscovery } from './discovery-check.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { checkVisitors, audit } from './visitor-check.mjs';
import { preview } from 'vite';
import { LECTURERS } from '../src/data/speqsData.ts';

// Exercise the exact output for both root and GitHub Pages builds.
const base = readFileSync('dist/index.html', 'utf8').match(
  /src="([^"]*\/)theme\.js"/,
)?.[1];
assert(base && base.startsWith('/'));
const server = await preview({
  base,
  preview: { host: '127.0.0.1', port: 0, open: false },
});
const url = 'http://127.0.0.1:' + server.httpServer.address().port + base;
let browser;
try {
  browser = await chromium.launch();
  const errors = [];
  async function open(width, height, blockedStorage = false) {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: width <= 760,
      hasTouch: width <= 760,
      reducedMotion: 'reduce',
      timezoneId: 'America/Los_Angeles',
    });
    context.setDefaultTimeout(10000);
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await context.route('**/*', (route) => {
      const href = route.request().url();
      if (href.startsWith(url) || href.startsWith('blob:'))
        return route.continue();
      errors.push('Unexpected request to ' + new URL(href).origin);
      return route.abort();
    });
    if (blockedStorage)
      await page.addInitScript(() => {
        for (const key of ['localStorage', 'sessionStorage'])
          Object.defineProperty(window, key, {
            get() {
              throw new DOMException('Denied', 'SecurityError');
            },
          });
      });
    await page.goto(url);
    await page.locator('#atas').waitFor();
    await page.evaluate(() => document.fonts.ready);
    return page;
  }
  async function checkWidth(page) {
    const width = page.viewportSize().width;
    assert(
      await page.evaluate(
        (w) => document.documentElement.scrollWidth <= w + 1,
        width,
      ),
      'Overflow at ' + width,
    );
    assert(
      await page.evaluate(() =>
        [...document.querySelectorAll('dialog[open]')].every(
          (d) => d.scrollWidth <= d.clientWidth + 1,
        ),
      ),
      'Dialog overflow',
    );
  }
  async function checkLinks(page) {
    const links = await page
      .locator('a[href]')
      .evaluateAll((nodes) => nodes.map((n) => n.href));
    let contacts = 0;
    for (const href of new Set(links)) {
      const dest = new URL(href);
      if (href.startsWith(url)) {
        if (dest.hash.startsWith('#jadual-2026/')) {
          const id = dest.hash.split('/')[1];
          assert(
            LECTURERS.some(
              (person) => person.id === id && person.timetableName,
            ),
          );
          continue;
        }
        if (dest.hash && dest.pathname === new URL(page.url()).pathname)
          assert(
            await page.evaluate(
              (id) => !!document.getElementById(id),
              dest.hash.slice(1),
            ),
            'Missing anchor ' + dest.hash,
          );
      } else {
        assert.equal(dest.protocol, 'https:');
        if (dest.hostname === 'wa.me') {
          contacts++;
          assert.equal(dest.pathname, '/60133422995');
        }
      }
    }
    assert(contacts > 0);
  }

  const phone = await open(390, 844);
  const tap = (selector) => phone.locator(selector).first().tap();
  await checkLinks(phone);
  await tap('.phone-nav a[href="#pakej-topik"]');
  await tap('.course-head .choose');
  await tap('.course:nth-of-type(2) .choose');
  await tap('.review-trigger');
  const review = phone.getByRole('dialog', { name: 'Pilihan anda' });
  for (const viewport of [
    { width: 844, height: 390 },
    { width: 390, height: 844 },
  ]) {
    await phone.setViewportSize(viewport);
    await phone.waitForFunction(
      (mobile) =>
        !!document.querySelector('dialog[open] .sheet-grip') === mobile,
      viewport.width <= 760,
    );
    assert.match(await review.innerText(), /RM980/);
    assert(
      await review
        .locator('a.btn')
        .evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight),
    );
    await checkWidth(phone);
  }
  await tap('dialog[open] a[href="#pilihan"]');
  await phone.locator('.admin-btn').scrollIntoViewIfNeeded();
  await phone.context().setOffline(true);
  await phone.locator('.offline-help').waitFor();
  assert(
    await phone
      .locator('.offline-help')
      .evaluate(
        (e) =>
          e.getBoundingClientRect().bottom > 0 &&
          e.getBoundingClientRect().top < innerHeight,
      ),
  );
  await phone.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    }),
  );
  await tap('.message-actions .doc');
  const draft = phone.locator('#pilihan textarea');
  await draft.waitFor();
  assert.match(await draft.inputValue(), /Pakej A.*Pakej B/);
  await phone.context().setOffline(false);
  await phone.locator('.offline-help').waitFor({ state: 'hidden' });
  await phone.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => {} },
    }),
  );
  await tap('.message-actions .doc');
  await phone
    .getByText('Mesej disalin.', { exact: true })
    .waitFor({ state: 'attached' });
  await phone.locator('.remember-plan input').check();
  const second = await phone.context().newPage();
  await second.goto(url);
  await second.locator('.review-trigger').filter({ hasText: '980' }).waitFor();
  await second.locator('.course-head .choose').first().click();
  await phone
    .locator('#pilihan .reference strong:last-child')
    .filter({ hasText: '490' })
    .waitFor();
  assert.equal(await phone.locator('.options [aria-pressed=true]').count(), 1);
  await second.close();
  await phone.goto(url + '#jadual-2026');
  await tap('.filter-trigger');
  await phone.locator('.past-filters select').first().selectOption('A');
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone
    .locator('dialog[open] .sheet-grip')
    .waitFor({ state: 'detached' });
  assert.equal(
    await phone
      .locator('dialog[open] .past-filters select')
      .first()
      .inputValue(),
    'A',
  );
  await phone.keyboard.press('Escape');
  await phone.locator('.filter-trigger').waitFor({ state: 'detached' });
  assert.equal(
    await phone.locator('.past-filters select').first().inputValue(),
    'A',
  );
  await phone.close();
  console.log(
    'Passed rotation, fees, offline guidance, copy fallback, shared plans and schedule filters.',
  );

  const small = await open(320, 640, true);
  await small.locator('.tools button').first().click();
  await small.locator('.reading').click();
  await small.locator('.preferences input').first().check();
  await small.keyboard.press('Escape');
  await small.locator('#cari').fill('تجويد'.repeat(500));
  assert((await small.locator('#cari').inputValue()).length <= 120);
  await small.locator('#cari').clear();
  await small.locator('.course-head .choose').first().click();
  await small.locator('#pilihan .reference').waitFor();
  await small.locator('.story-picker select').selectOption('1');
  await small.locator('.read-story').click();
  await small.locator('#participant-text [lang=ar][dir=rtl]').waitFor();
  await checkWidth(small);
  await small.locator('#soalan-lazim summary').first().focus();
  await small.keyboard.press('Enter');
  await small.locator('#soalan-lazim details[open] p').waitFor();
  await small.close();
  console.log(
    'Passed large text, denied storage, Arabic, input length and keyboard FAQ.',
  );

  const desktop = await open(1440, 900);
  assert.equal(await desktop.locator('.phone-nav,.mobile-rail').count(), 0);
  await desktop.locator('.hero button.btn').click();
  await desktop.locator('.questions label').first().click();
  await desktop.locator('.finder-end .btn').click();
  await desktop.locator('.questions label').last().click();
  await desktop.locator('.finder-end .btn').click();
  await desktop.keyboard.press('Escape');
  await desktop.locator('.hero button.btn').click();
  await desktop
    .getByRole('heading', { name: 'Bagaimana anda mahu belajar?' })
    .waitFor();
  await desktop.locator('.finder-end .doc').click();
  assert.equal(
    await desktop.locator('.questions :checked').inputValue(),
    'familiar',
  );
  await desktop.locator('.finder-end .doc').click();
  assert.equal(await desktop.locator('.questions :checked').inputValue(), '0');
  await desktop.keyboard.press('Escape');
  await desktop.locator('header a[href="#pakej-topik"]').click();
  await desktop.locator('header a[href="#soalan-lazim"]').click();
  await desktop.goBack();
  assert.equal(new URL(desktop.url()).hash, '#pakej-topik');
  await desktop.locator('.course-head .choose').first().click();
  await desktop.locator('.float a').click();
  let downloads = 0;
  desktop.on('download', () => downloads++);
  const download = desktop.waitForEvent('download');
  await desktop.locator('.plan-export button').first().dblclick();
  assert.equal((await download).suggestedFilename(), 'SPeQS-Pelan-A.pdf');
  assert.equal(downloads, 1);
  assert(await desktop.locator('.plan-export button').first().isDisabled());
  await desktop.goto(url + 'konvokesyen/#galeri');
  await desktop.locator('.frames').waitFor();
  await checkLinks(desktop);
  const photo = await desktop
    .locator('.frames img')
    .first()
    .evaluate((e) => e.src);
  await desktop.route(photo, (route) => route.abort(), { times: 1 });
  await desktop.locator('.frames button').first().click();
  await desktop.locator('.photo-error button').click();
  await desktop.waitForFunction(
    () => document.querySelector('.photo-dialog img')?.naturalWidth > 0,
  );
  await desktop.keyboard.press('Escape');
  await checkWidth(desktop);
  await checkVisitors(open, url, checkWidth);
  await checkDiscovery(open, url, checkWidth);
  await checkMotion(open, checkWidth, audit);
  assert.deepEqual(errors, []);
  console.log(
    'Passed desktop layout, PDF, archive, photo recovery and internal links.',
  );
} finally {
  await browser?.close();
  await server.close();
}
