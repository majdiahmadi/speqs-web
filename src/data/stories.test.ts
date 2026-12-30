import { describe, expect, it } from 'vitest';
import { certificateSubjects, PACKAGES, TESTIMONIALS } from './speqsData';

describe('Participant stories', () => {
  it('shows excerpts that occur verbatim in the full accounts', () => {
    for (const item of TESTIMONIALS) {
      expect(item.excerpt.trim()).not.toBe('');
      expect(item.segments.map((part) => part.text).join('')).toContain(
        item.excerpt,
      );
    }
  });

  it('matches the four subjects on the example to distinct Package B syllabus entries', () => {
    const ids = certificateSubjects.map(([id]) => id);
    const subjects = PACKAGES.find((p) => p.id === 'B')!.subjects;
    expect(new Set(ids).size).toBe(4);
    for (const id of ids) expect(subjects.some((s) => s.id === id)).toBe(true);
  });

  it('keeps the personal Facebook story separate from the faculty highlights', () => {
    const story = TESTIMONIALS.find((item) => item.id === 'sijil-2026')!;
    expect(story.sourceLabel).toContain('peserta di Facebook');
    expect(story.packageBadge).toBe('Pakej B');
    expect(story.intakeLabel).toContain('2026');
  });
});
