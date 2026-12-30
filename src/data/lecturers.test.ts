import { describe, expect, it } from 'vitest';
import { LECTURERS, PACKAGES } from './speqsData';

describe('lecturer directory', () => {
  it('has a unique, complete entry for each lecturer', () => {
    expect(new Set(LECTURERS.map((l) => l.id)).size).toBe(LECTURERS.length);
    for (const lecturer of LECTURERS) {
      expect(lecturer.expertise).toBeTruthy();
      expect(lecturer.qualifications.length).toBeGreaterThan(0);
    }
  });
  it('resolves each related topic to a unique subject in the syllabus', () => {
    const all = PACKAGES.flatMap((p) => p.subjects.map((s) => s.id));
    for (const person of LECTURERS) {
      expect(person.subjects.length).toBeGreaterThan(0);
      for (const id of person.subjects)
        expect(all.filter((x) => x === id)).toHaveLength(1);
    }
  });
  it('keeps the portrait frames within the FPQS banner', () => {
    for (const {
      portrait: { x, y, width },
    } of LECTURERS) {
      expect(Math.min(x, y, width)).toBeGreaterThan(0);
      expect(x + width).toBeLessThanOrEqual(1600);
      expect(y + (width * 4) / 3).toBeLessThanOrEqual(687);
    }
  });
});
