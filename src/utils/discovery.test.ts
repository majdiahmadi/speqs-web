import { describe, it, expect } from 'vitest';
import { PACKAGES, LECTURERS, FAQS } from '../data/speqsData';
import { learningGoals, routes } from '../data/learning';
import {
  filterPackagesByQueryAndDay,
  matchesSearch,
  subjectEnquiry,
  calculateFeeSummary,
  overlapAdvice,
} from './enrollment';
import { comparisonPair } from './planner';

describe('subject discovery', () => {
  const find = (q: string) =>
    filterPackagesByQueryAndDay(PACKAGES, 'semua', q).map((p) => p.id);
  it('accepts reordered words, alternate spellings and query prefixes without joining unrelated subjects', () => {
    expect(find('tajwid asas')).toEqual(['A']);
    expect(find('asas tajwid')).toEqual(['A']);
    expect(find('kelas tajwid')).toEqual(['A', 'B']);
    expect(find('tafsir quran')).toEqual(['B']);
    expect(find('Al-Qur’an Tafsir')).toEqual(['B']);
    expect(find('kiraat lanjutan')).toEqual(['E']);
    expect(find('tematik hadits')).toEqual(['B']);
    expect(find('Pakej A')).toEqual(['A']);
  });
  it('matches the corresponding package for all complete titles', () => {
    for (const pkg of PACKAGES)
      for (const subject of pkg.subjects)
        expect(find(subject.title)).toContain(pkg.id);
  });
  it('searches FAQ answers as well as titles', () => {
    const faq = (q: string) =>
      FAQS.filter((f) => matchesSearch(q, f.question + ' ' + f.answer)).map(
        (f) => f.id,
      );
    expect(faq('email spam')).toEqual([1]);
    expect(faq('pautan ansuran')).toEqual([4]);
    expect(faq('konvo harga')).toEqual([12]);
  });
  it('covers the entire curriculum with outcomes and related lecturers', () => {
    const ids = PACKAGES.flatMap((pkg) => pkg.subjects.map((s) => s.id));
    expect(new Set(routes.flatMap((r) => [...r.ids]))).toEqual(new Set(ids));
    expect(Object.keys(learningGoals).sort()).toEqual([...ids].sort());
    for (const id of ids)
      expect(LECTURERS.some((l) => l.subjects.includes(id))).toBe(true);
  });
  it('parses only two different package IDs in a shared comparison', () => {
    for (const a of PACKAGES)
      for (const b of PACKAGES)
        expect(comparisonPair('#banding-' + a.id + '-' + b.id)).toEqual(
          a.id === b.id ? undefined : [a.id, b.id],
        );
    expect(comparisonPair('#banding-A-X')).toBeUndefined();
    expect(comparisonPair('#banding-A-B-C')).toBeUndefined();
  });
  it('names both the chosen mode and actual packages when days overlap', () => {
    const fees = calculateFeeSummary(['A', 'C', 'E', 'F']);
    const text = overlapAdvice(fees, ['A', 'E']);
    expect(text).toContain('Pakej C secara langsung');
    expect(text).toContain('Pakej A, E melalui rakaman');
    expect(text).not.toContain('Ahad');
    expect(overlapAdvice(fees, ['A', 'C', 'E'])).toContain('Semua kelas');
    expect(overlapAdvice(calculateFeeSummary(['A', 'B']), [])).toBe('');
  });
  it('uses the selected subject only in a contextual enquiry', () => {
    for (const pkg of PACKAGES)
      pkg.subjects.forEach((s, i) => {
        const draft = subjectEnquiry(pkg, i);
        expect(draft).toContain(s.title);
        expect(draft).toContain(pkg.label);
        expect(draft).not.toMatch(/bayaran|ansuran/);
      });
  });
});
