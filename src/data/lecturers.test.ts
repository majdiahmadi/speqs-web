import { describe, expect, it } from 'vitest';
import { findLecturers } from '../utils/lecturers';
import { LECTURERS, PACKAGES } from './speqsData';

describe('lecturer directory', () => {
  it('has a unique, complete entry for each lecturer', () => {
    expect(LECTURERS).toHaveLength(36);
    expect(new Set(LECTURERS.map((l) => l.id)).size).toBe(36);
    expect(new Set(LECTURERS.map((l) => l.name)).size).toBe(36);
    expect(LECTURERS.slice(0, 6).map((l) => l.id)).toEqual([
      'ahmad-sanusi',
      'muhammad-arif',
      'shamsul-hakim',
      'sobri-ellias',
      'anuar-hasin',
      'mohd-zohdi',
    ]);
    expect(LECTURERS[5].name).toBe('Prof. Madya Dr. Mohd Zohdi bin Mohd Amin');
    for (const lecturer of LECTURERS) {
      expect(lecturer.expertise).toBeTruthy();
      expect(lecturer.name).toBeTruthy();
      if (lecturer.portrait)
        expect(lecturer.qualifications?.length).toBeGreaterThan(0);
    }
  });
  it('finds names, common abbreviations and syllabus topics', () => {
    for (const person of LECTURERS)
      expect(findLecturers(person.name)).toContain(person);
    for (const [term, id] of [
      ['PM Dr Muhammad Zohdi', 'mohd-zohdi'],
      ['Nurul Wahidah', 'nurulwahidah'],
      ['Ust Zamrie', 'zamrie'],
      ['Syed Chaedar', 'syed-chaedar'],
      ['Hafiz Saleh', 'muhammad-hafiz'],
      ['A. Irwan', 'a-irwan'],
      ['Hadith', 'norzulaili'],
    ]) {
      expect(findLecturers(term).map((l) => l.id)).toContain(id);
    }
    expect(findLecturers('xyzxyz')).toHaveLength(0);
    expect(findLecturers(' ')).toEqual(LECTURERS);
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
    expect(LECTURERS.filter((l) => l.portrait)).toEqual(LECTURERS.slice(0, 5));
    for (const { portrait } of LECTURERS) {
      if (!portrait) continue;
      const { x, y, width } = portrait;
      expect(Math.min(x, y, width)).toBeGreaterThan(0);
      expect(x + width).toBeLessThanOrEqual(1600);
      expect(y + (width * 4) / 3).toBeLessThanOrEqual(687);
    }
  });
});
