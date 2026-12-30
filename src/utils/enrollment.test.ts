import { describe, expect, it } from 'vitest';
import { PACKAGES } from '../data/speqsData';
import {
  buildRegistrationMessage,
  buildWhatsAppUrl,
  calculateFeeSummary,
  filterPackagesByQueryAndDay,
} from './enrollment';

describe('calculateFeeSummary', () => {
  it('only exposes historical offers for the two published sizes', () => {
    expect(calculateFeeSummary([]).referencePrice).toBeNull();
    expect(calculateFeeSummary(['A', 'A']).referencePrice).toBe(450);
    expect(calculateFeeSummary(['A', 'B']).referencePrice).toBe(850);
    expect(calculateFeeSummary(['A', 'B']).hasSameDayOverlap).toBe(false);
  });

  it('reports both weekend collisions without inventing additional discounts', () => {
    const all = calculateFeeSummary(PACKAGES.map((p) => p.id));
    expect(all.overlapDays).toEqual(['Sabtu', 'Ahad']);
    expect(all.referencePrice).toBeNull();
  });

  it('detects same-day overlap when selecting two Saturday packages (A and C)', () => {
    const result = calculateFeeSummary(['C', 'A']);
    expect(result.referencePrice).toBe(850);
    expect(result.hasSameDayOverlap).toBe(true);
    expect(result.overlapDays).toEqual(['Sabtu']);
    expect(result.selectedPackages.map((p) => p.id)).toEqual(['A', 'C']);
  });

  it('flags Sunday overlap and leaves three-package price unknown', () => {
    const result = calculateFeeSummary(['A', 'B', 'D']);
    expect(result.count).toBe(3);
    expect(result.referencePrice).toBeNull();
    expect(result.hasSameDayOverlap).toBe(true);
    expect(result.overlapDays).toEqual(['Ahad']);
  });
});

describe('buildWhatsAppUrl', () => {
  it('requests current information for general inquiry without selections', () => {
    const url = buildWhatsAppUrl('601129919471', [], 'penuh');
    expect(url).toContain('https://wa.me/601129919471?text=');
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).not.toContain('Ogos 2026');
    expect(decoded).toContain('April 2027');
    expect(decoded).not.toContain('April 2026');
  });

  it('encodes selected packages, payment option, and overlap acknowledgment for Cik Fatiha', () => {
    const message = buildRegistrationMessage(['A', 'C'], 'ansuran');
    expect(message).toContain('Pakej A (Sabtu)');
    expect(message).toContain('Pakej C (Sabtu)');
    expect(message).toContain('secara ansuran');
    expect(message).toContain('rakaman');

    const url = buildWhatsAppUrl('+6013-629 1569', ['A', 'C'], 'ansuran');
    expect(url.startsWith('https://wa.me/60136291569?text=')).toBe(true);
  });
});

describe('filterPackagesByQueryAndDay', () => {
  it('filters by Saturday schedule', () => {
    const result = filterPackagesByQueryAndDay(PACKAGES, 'Sabtu', '');
    expect(result.map((p) => p.id)).toEqual(['A', 'C', 'E']);
  });

  it('finds packages by deep verbatim topic keywords ignoring apostrophes', () => {
    expect(
      filterPackagesByQueryAndDay(PACKAGES, 'semua', 'dajjal').map((p) => p.id),
    ).toEqual(['D']);
    expect(
      filterPackagesByQueryAndDay(PACKAGES, 'semua', 'ijaz').map((p) => p.id),
    ).toEqual(['C']);
    expect(
      filterPackagesByQueryAndDay(PACKAGES, 'semua', 'orientalis').map(
        (p) => p.id,
      ),
    ).toEqual(['C']);
    expect(
      filterPackagesByQueryAndDay(PACKAGES, 'Ahad', 'qiraat').map((p) => p.id),
    ).toEqual(['D', 'F']);
    expect(
      filterPackagesByQueryAndDay(
        PACKAGES,
        'Ahad',
        'Pengenalan Ilmu Qiraat',
      ).map((p) => p.id),
    ).toEqual(['D']);
  });

  it('finds both spellings of hadis and common variations of al-Quran', () => {
    const find = (query: string) =>
      filterPackagesByQueryAndDay(PACKAGES, 'semua', query).map((p) => p.id);
    expect(find('hadis tematik')).toEqual(['B']);
    expect(find('Hadith Fitan')).toEqual(['D']);
    expect(find('Tafsir Al Quran')).toEqual(['B']);
  });

  it('returns empty array when no topic matches', () => {
    expect(
      filterPackagesByQueryAndDay(PACKAGES, 'semua', 'kriptografi'),
    ).toEqual([]);
  });

  it('handles emoji, whitespace-only, and 5000-character search inputs safely', () => {
    expect(filterPackagesByQueryAndDay(PACKAGES, 'semua', '   ')).toHaveLength(
      6,
    );
    expect(filterPackagesByQueryAndDay(PACKAGES, 'semua', '📖🔥')).toEqual([]);
    expect(
      filterPackagesByQueryAndDay(
        PACKAGES,
        'semua',
        'tajwid ' + 'a'.repeat(5000),
      ),
    ).toEqual([]);
  });

  it('includes official fee verification wording in registration message', () => {
    const message = buildRegistrationMessage(['A'], 'penuh');
    expect(message).toContain('sahkan jadual, jumlah yuran');
    expect(message).not.toMatch(/RM|2026/);
  });
});
