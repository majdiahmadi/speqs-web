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

  it('shows the redacted post with the matching Facebook feedback only', () => {
    const attachments = TESTIMONIALS.filter((item) => item.postImage);
    expect(attachments).toHaveLength(1);
    expect(attachments[0].id).toBe('sijil-2026');
    expect(attachments[0].postImage).toBe('images/perkongsian-peserta.webp');
  });

  it('keeps the personal Facebook story separate from the faculty highlights', () => {
    const story = TESTIMONIALS.find((item) => item.id === 'sijil-2026')!;
    expect(story.sourceLabel).toContain('peserta di Facebook');
    expect(story.packageBadge).toBe('Pakej B');
    expect(story.intakeLabel).toContain('2026');
  });
});
