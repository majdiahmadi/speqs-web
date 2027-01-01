import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { PACKAGES } from '../src/data/speqsData.ts';

export async function audit(page) {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.evaluate(
      readFileSync('node_modules/axe-core/axe.min.js', 'utf8'),
    );
  const violations = await page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'],
    });
    return report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
  });
  assert.deepEqual(violations, []);
}

async function visual(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() =>
    [...document.images].every((img) => img.loading === 'lazy' || img.complete),
  );
  const candidate = await page.screenshot({ animations: 'disabled' });
  const path = 'scripts/visual/' + name + '.png';
  if (process.argv.includes('--update-visual')) {
    mkdirSync('scripts/visual', { recursive: true });
    writeFileSync(path, candidate);
    return;
  }
  // Compare averaged colours in small blocks to tolerate font rasterisation
  // differences across local Windows and GitHub's Linux Chromium builds.
  const error = await page.evaluate(
    async (images) => {
      const [a, b] = await Promise.all(
        images.map(async (src) => {
          const img = new Image();
          img.src = 'data:image/png;base64,' + src;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width / 20);
          canvas.height = Math.round(img.height / 20);
          const c = canvas.getContext('2d');
          c.imageSmoothingQuality = 'high';
          c.drawImage(img, 0, 0, canvas.width, canvas.height);
          return c.getImageData(0, 0, canvas.width, canvas.height).data;
        }),
      );
      if (a.length !== b.length) return 1;
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (
          Math.max(...[0, 1, 2].map((k) => Math.abs(a[i + k] - b[i + k]))) > 28
        )
          changed++;
      }
      return (4 * changed) / a.length;
    },
    [candidate.toString('base64'), readFileSync(path, 'base64')],
  );
  assert(
    error < 0.035,
    name + ' visual change in ' + (100 * error).toFixed(1) + '% of blocks',
  );
}

async function download(page, button) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    button.click(),
  ]);
  return readFileSync(await file.path());
}

async function readQr(page, bytes) {
  const address = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + data;
    await image.decode();
    const canvas = document.createElement('canvas');
    const width = (canvas.width = image.width);
    const height = (canvas.height = image.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return window.jsQR(
      ctx.getImageData(0, 0, width, height).data,
      width,
      height,
    )?.data;
  }, bytes.toString('base64'));
  assert.equal(address, 'https://majdiahmadi.github.io/speqs-web/');
}

// The patterned faculty section can prevent automated contrast checks from
// resolving a transparent background. Check the rendered button directly.
async function checkFacultyToggle(page) {
  const toggle = page.locator('.faculty-toggle');
  const colors = await page
    .locator('.hero button.btn, .faculty-toggle')
    .evaluateAll((buttons) =>
      buttons.map((button) => {
        const { color, backgroundColor } = getComputedStyle(button);
        return [color, backgroundColor];
      }),
    );
  assert.deepEqual(
    colors[1],
    colors[0],
    'Faculty toggle must use the primary action colours',
  );
  await toggle.click();
  await page.locator('#faculty-directory').waitFor();
  await toggle.click();
  await page.locator('#faculty-directory').waitFor({ state: 'hidden' });
}

export async function checkVisitors(open, url, checkWidth) {
  await checkFinder(open, checkWidth);
  const p = await open(390, 844);
  await audit(p);
  await p.locator('.phone-nav [href="#yuran-daftar"]').click();
  await p.waitForFunction(
    () =>
      document.querySelector('#yuran-daftar').getBoundingClientRect().top < 100,
  );
  assert(
    await p
      .locator('.admin-btn')
      .evaluate(
        (e) =>
          e.getBoundingClientRect().bottom <=
          document.querySelector('.phone-nav').getBoundingClientRect().top,
      ),
  );
  await visual(p, 'phone-fees');
  await p.locator('.options button').first().click();
  await p.locator('.options button').nth(2).click();
  await p.locator('#pilihan input[type=radio]').last().check();
  await p.getByRole('button', { name: 'Kosongkan', exact: true }).click();
  await p.getByRole('button', { name: 'Undur', exact: true }).click();
  assert.equal(
    await p.locator('.options button[aria-pressed=true]').count(),
    2,
  );
  assert(await p.locator('#pilihan input[type=radio]').last().isChecked());
  assert.match(await p.locator('.fee-summary').innerText(), /980/);
  await p.evaluate(readFileSync('node_modules/jsqr/dist/jsQR.js', 'utf8'));
  await readQr(p, await download(p, p.locator('.plan-export button').last()));
  await readQr(p, await download(p, p.locator('.guide-files button').last()));
  const pdf = await PDFDocument.load(
    await download(p, p.locator('.guide-files button').first()),
  );
  assert.equal(pdf.getPageCount(), 1);
  assert.match(pdf.getTitle(), /SPeQS/);
  // Some test machines allow clipboard access by default. Force the manual
  // path on every full navigation, including links opened from a clean tab.
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
  });
  for (const pkg of PACKAGES) {
    await p.goto(url + '?source=private#pakej-' + pkg.id);
    const share = p.locator('#pakej-' + pkg.id + ' .share-link');
    await share.locator('button').click();
    assert.equal(
      await share.locator('input').inputValue(),
      url + '#pakej-' + pkg.id,
    );
    for (const subject of pkg.subjects) {
      const target = url + '#sinopsis-' + subject.id;
      await p.goto(target);
      const dialog = p.getByRole('dialog', {
        name: subject.title,
        exact: true,
      });
      await dialog.waitFor();
      await dialog.locator('.share-link button').click();
      assert.equal(
        await dialog.locator('.share-link input').inputValue(),
        target,
      );
      await checkWidth(p);
      if (subject.id === 'a-tajwid') await audit(p);
      await p.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      assert(
        await p
          .locator('#subjek-' + subject.id + ' button')
          .evaluate((el) => el === document.activeElement),
      );
    }
  }
  // Simulate native sharing without submitting anything to another app.
  await p.goto(url + '#pakej-F');
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'share', {
      value: async ({ url }) => {
        window.sharedUrl = url;
      },
      configurable: true,
    });
  });
  await p.locator('#pakej-F .share-link button').click();
  assert.equal(await p.evaluate(() => window.sharedUrl), url + '#pakej-F');
  await p.goto(url + 'konvokesyen/');
  await audit(p);
  await p.close();
  const limited = await open(360, 740);
  await limited.evaluate(() => localStorage.setItem('speqs-data', 'limited'));
  const requests = [];
  limited.on('request', (req) => requests.push(req.url()));
  await limited.reload({ waitUntil: 'networkidle' });
  assert(
    !requests.some(
      (href) => href.includes('pengajian.webp') || href.includes('/konvo/'),
    ),
  );
  await limited.close();
  const wide = await open(1440, 900);
  await visual(wide, 'desktop-home');
  await audit(wide);
  await checkFacultyToggle(wide);
  await wide.locator('.course-head h3 button').first().focus();
  await wide.keyboard.press('Enter');
  await wide.locator('.subject-btn').first().focus();
  await wide.keyboard.press('Enter');
  await wide.locator('.subject-dialog[open]').waitFor();
  await wide.keyboard.press('Escape');
  await wide.locator('.subject-dialog').waitFor({ state: 'detached' });
  assert(
    await wide
      .locator('.subject-btn')
      .first()
      .evaluate((el) => el === document.activeElement),
  );
  // At 200% zoom a 1440 x 900 desktop has a 720 x 450 CSS viewport.
  await wide.setViewportSize({ width: 720, height: 450 });
  await checkWidth(wide);
  await wide.locator('.tools button').first().click();
  await checkFacultyToggle(wide);
  await wide.locator('.tools button').first().click();
  await wide.goto(url + '#yuran-daftar');
  await wide.locator('.options button').last().click();
  await checkWidth(wide);
  await wide.close();
  console.log(
    'Passed accessibility scans, screenshots, reflow, undo, 29 sharing links, keyboard return, brochure and QR decoding.',
  );
}

async function checkFinder(open, checkWidth) {
  const p = await open(390, 844);
  const first = (selector) => p.locator(selector).first();
  const next = first('.finder-end .btn');
  const choose = async (name) => {
    assert.equal(await p.locator('.finder .questions').count(), 1);
    await p.locator('.questions label').filter({ hasText: name }).click();
    assert(await next.isEnabled());
    await next.click();
  };
  await first('.hero button.btn').click();
  assert(await next.isDisabled());
  await audit(p);
  await choose('Tajwid dan bacaan');
  await choose('Baru bermula');
  await choose('Rakaman sahaja');
  await first('.finder-result').waitFor();
  assert.match(await first('.finder-total').innerText(), /Pakej A.*RM490/s);
  assert.match(
    await first('.finder-voice').innerText(),
    /rakaman banyak membantu/,
  );
  assert.equal(await first('.finder-count select').inputValue(), '1');
  await first('.finder-count select').selectOption('2');
  assert.match(await first('.finder-total').innerText(), /RM980/);
  assert.equal(await p.locator('.options [aria-pressed=true]').count(), 0);
  await first('.match summary').click();
  assert(await first('.finder-subject').isVisible());
  await audit(p);
  const [card] = await Promise.all([
    p.waitForEvent('download'),
    first('.finder-actions button').click(),
  ]);
  assert.equal(card.suggestedFilename(), 'SPeQS-Pilihan-A-B.png');
  await p
    .locator('.finder-actions')
    .getByText('Muat turun dimulakan', { exact: true })
    .first()
    .waitFor();
  await first('.finder-end .doc').click();
  assert.equal(
    await first('.questions input:checked').inputValue(),
    'recorded',
  );
  await choose('Langsung sahaja');
  await choose('Sabtu');
  assert.equal(await p.locator('.finder-count').count(), 0);
  assert.match(await first('.finder-total').innerText(), /RM490/);
  await p.getByRole('button', { name: 'Semak pertanyaan WhatsApp' }).click();
  await p.waitForFunction(() => document.activeElement?.id === 'hubungi');
  assert.match(p.url(), /#hubungi$/);
  assert.equal(await p.locator('.options [aria-pressed=true]').count(), 1);
  await p.reload();
  await first('#pilihan .reference').waitFor();
  assert.equal(await p.locator('.saved-plan').count(), 0);
  await first('.remember-plan input').check();
  await p.reload();
  await first('.saved-plan').waitFor();
  assert.match(
    await first('.saved-plan').innerText(),
    /Pakej A.*Sabtu.*RM490/s,
  );
  await first('.saved-plan a[href="#jadual"]').click();
  await first('.weekend').waitFor();
  await first('.saved-plan a[href="#pilihan"]').click();
  await p.getByRole('button', { name: 'Kosongkan', exact: true }).click();
  await first('.saved-plan').waitFor({ state: 'detached' });
  await p.reload();
  await first('.hero').waitFor();
  assert.equal(await p.locator('.saved-plan').count(), 0);
  await p.setViewportSize({ width: 320, height: 640 });
  await p.evaluate(() => {
    document.documentElement.dataset.reading = 'large';
    document.documentElement.dataset.theme = 'dark';
  });
  await first('.hero button.btn').click();
  await checkWidth(p);
  await choose('Belum pasti');
  await choose('Baru bermula');
  await choose('Langsung dan rakaman');
  await choose('Kedua-dua hari');
  await first('.finder-count select').selectOption('6');
  assert.match(await first('.finder-total').innerText(), /2,940/);
  await checkWidth(p);
  await first('.finder-actions').getByText('Mula semula').click();
  assert(await next.isDisabled());
  await p.keyboard.press('Escape');
  await p.close();
  console.log(
    'Passed guided recommendations, recorded-only path, fees, card download, enquiry review and opt-in plan recovery.',
  );
}
