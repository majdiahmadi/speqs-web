import assert from 'node:assert/strict';

export async function checkMotion(open, checkWidth, audit) {
  const p = await open(390, 844);
  const first = (selector) => p.locator(selector).first();
  const click = (selector) => first(selector).click();
  const closed = () => first('dialog[open]').waitFor({ state: 'hidden' });
  const settle = (locator) =>
    locator.evaluate(async (node) => {
      await Promise.allSettled(node.getAnimations().map((a) => a.finished));
    });
  await click('.hero button.btn');
  assert.equal(
    await first('.finder').evaluate(
      (d) => d.getAnimations({ subtree: true }).length,
    ),
    0,
  );
  await p.keyboard.press('Escape');
  await closed();
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  // Pause mid-flight to test reversing both directions without depending on CPU speed.
  await p.evaluate(() => {
    document.querySelector('.hero button.btn').click();
    const panel = document.querySelector('.finder');
    const animation = panel
      .getAnimations()
      .find((a) => a.effect.target === panel && !a.effect.pseudoElement);
    animation.pause();
    animation.currentTime = 65;
    panel.querySelector('.icon-btn').click();
    if (!panel.dataset.leaving) throw new Error('Close ignored during entry');
    panel.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    if (panel.dataset.leaving)
      throw new Error('Interrupted exit still pending');
  });
  const panel = first('.finder');
  await settle(panel);
  assert(await panel.isVisible());
  const next = first('.finder-end .btn');
  const start = await next.boundingBox();
  for (const label of [
    'Tajwid dan bacaan',
    'Baru bermula',
    'Langsung sahaja',
    'Sabtu',
  ]) {
    await p
      .locator('.questions label')
      .filter({ hasText: label })
      .first()
      .click();
    await next.click();
    await settle(first('.finder-step'));
    const box = await next.boundingBox();
    assert(
      Math.abs(box.y - start.y) < 1 && Math.abs(box.x - start.x) < 1,
      'Finder controls moved',
    );
    assert.match(await first('.progress-label').innerText(), /daripada 4/);
    await checkWidth(p);
  }
  await p.keyboard.press('Escape');
  await closed();
  assert(
    await first('.hero button.btn').evaluate(
      (el) => el === document.activeElement,
    ),
  );
  await click('.reading');
  const sheet = first('dialog[open]');
  await settle(sheet);
  const grip = first('dialog[open] .sheet-grip');
  const { x, y, width, height } = await grip.boundingBox();
  const pull = async (distance) => {
    await p.mouse.move(x + width / 2, y + height / 2);
    await p.mouse.down();
    await p.mouse.move(x + width / 2, y + height / 2 + distance, { steps: 3 });
    assert(Math.abs((await grip.boundingBox()).y - y - distance) < 2);
    await p.mouse.up();
  };
  await pull(15);
  await settle(sheet);
  assert(Math.abs((await grip.boundingBox()).y - y) < 1);
  await pull(140);
  await closed();
  await click('.programme-mosaic button');
  await settle(sheet);
  const photo = first('.photo-dialog img');
  await photo.evaluate((img) => img.decode());
  const before = await photo.getAttribute('src');
  const touch = async (type, x, y, count = 1) =>
    photo.evaluate(
      (img, { type, x, y, count }) => {
        const point = new Touch({
          identifier: 1,
          target: img,
          clientX: x,
          clientY: y,
        });
        const touches = Array(count).fill(point);
        img.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            touches,
            changedTouches: [point],
          }),
        );
      },
      { type, x, y, count },
    );
  await touch('touchstart', 220, 200);
  await touch('touchmove', 170, 200);
  assert.match(await photo.evaluate((el) => el.style.transform), /-50px/);
  await touch('touchstart', 170, 200, 2);
  await touch('touchend', 80, 200, 0);
  await settle(photo);
  assert.equal(await photo.getAttribute('src'), before);
  await touch('touchstart', 250, 200);
  await touch('touchmove', 150, 200);
  await touch('touchend', 100, 200, 0);
  assert.notEqual(await photo.getAttribute('src'), before);
  await photo.evaluate((img) => img.decode());
  await settle(photo);
  await touch('touchstart', 140, 200);
  await touch('touchmove', 140, 315);
  await touch('touchend', 140, 365, 0);
  await closed();
  await p.setViewportSize({ width: 1280, height: 840 });
  await click('.study-nav a[href="#banding"]');
  await first('.compare').waitFor();
  assert(await first('.study-nav [aria-current] .tab-line').isVisible());
  await click('.study-nav a[href="#pakej-topik"]');
  await click('.course-head h3 button');
  const subject = first('.course .subject-btn');
  await subject.click();
  await settle(sheet);
  await p.keyboard.press('Escape');
  await closed();
  assert(await subject.evaluate((el) => document.activeElement === el));
  await checkWidth(p);
  await audit(p);
  await p.close();
  console.log(
    'Passed motion preferences, interrupted dialogs, stable controls, sheet gestures, gallery zoom cancellation and focus return.',
  );
}
