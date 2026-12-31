import { describe, expect, it } from 'vitest';
import { TESTIMONIALS } from './speqsData';

describe('Participant stories', () => {
  it('shows excerpts that occur verbatim in the full accounts', () => {
    for (const item of TESTIMONIALS) {
      expect(item.excerpt.trim()).not.toBe('');
      expect(item.segments.map((part) => part.text).join('')).toContain(
        item.excerpt,
      );
    }
  });

  it('uses only exact, attributed participant statements in recommendations', () => {
    const excerpts = TESTIMONIALS.filter((item) => item.finderExcerpt);
    expect(excerpts.map((item) => item.id)).toEqual(['t2', 't4']);
    for (const item of excerpts) {
      expect(item.segments.map((part) => part.text).join('')).toContain(
        item.finderExcerpt,
      );
      expect(item.sourceLabel).toBeTruthy();
    }
  });
  it('shows the redacted post with the matching Facebook feedback only', () => {
    const attachments = TESTIMONIALS.filter(
      (item) => item.source === 'facebook',
    );
    expect(attachments).toHaveLength(1);
    expect(attachments[0].id).toBe('sijil-2026');
    expect(attachments[0].postImage).toBe('images/perkongsian-peserta.webp');
  });

  it('associates each April 2025 chat with its own message', () => {
    const chats = TESTIMONIALS.filter((item) => item.source === 'whatsapp');
    expect(chats.map(({ id, postImage }) => [id, postImage])).toEqual([
      ['t1', 'images/speqs-2025-abcd.png'],
      ['t2', 'images/speqs-2025-b-pensyarah.png'],
      ['t3', 'images/speqs-2025-b-rakaman.png'],
      ['t4', 'images/speqs-2025-d.png'],
    ]);
    for (const chat of chats) {
      expect(chat.intakeLabel).toContain('April 2025');
      expect(chat.sourceLabel).toContain('WhatsApp');
      const text = chat.segments.map((part) => part.text).join('');
      expect(text).not.toMatch(/(?:\d[ +()-]*){9}/);
    }
  });

  it('preserves suggestions and caveats alongside the positive excerpts', () => {
    const study = TESTIMONIALS.find((item) => item.id === 't3')!;
    const admin = TESTIMONIALS.find((item) => item.id === 't4')!;
    expect(study.context).toContain('Tajwid Lanjutan');
    expect(admin.segments[0].text).toContain('rakaman yang lewat dikongsi');
  });

  it('keeps the personal Facebook story separate from the faculty highlights', () => {
    const story = TESTIMONIALS.find((item) => item.id === 'sijil-2026')!;
    expect(story.sourceLabel).toContain('peserta di Facebook');
    expect(story.packageBadge).toBe('Pakej B');
    expect(story.intakeLabel).toContain('2026');
  });
});
