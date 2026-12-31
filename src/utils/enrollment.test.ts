import homePage from '../../index.html?raw';
import { describe, expect, it } from 'vitest';
import { ADMIN_CONTACTS, PACKAGES, PROGRAM_INFO } from '../data/speqsData';
import {
  buildRegistrationMessage,
  buildWhatsAppUrl,
  calculateFeeSummary,
  filterPackagesByQueryAndDay,
} from './enrollment';

describe('calculateFeeSummary', () => {
  it('keeps the structured offer in sync with the per-package rate', () => {
    const json = homePage.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    expect(json).not.toBeNull();
    const { offers } = JSON.parse(json![1]);
    expect(offers.priceCurrency).toBe('MYR');
    expect(Number(offers.price)).toBe(PROGRAM_INFO.pricing.normalSingle);
  });

  it('calculates normal pricing at RM490 per package including registration', () => {
    expect(PROGRAM_INFO.pricing.normalSingle).toBe(490);
    expect(calculateFeeSummary([]).estimatedTotal).toBeNull();
    expect(calculateFeeSummary(['A', 'A']).estimatedTotal).toBe(490);
    expect(calculateFeeSummary(['A', 'B']).estimatedTotal).toBe(980);
    expect(calculateFeeSummary(['A', 'B']).hasSameDayOverlap).toBe(false);
  });

  it('reports both weekend collisions and scales normal estimate across packages', () => {
    const all = calculateFeeSummary(PACKAGES.map((p) => p.id));
    expect(all.overlapDays).toEqual(['Sabtu', 'Ahad']);
    expect(all.estimatedTotal).toBe(490 * 6);
  });

  it('detects same-day overlap when selecting two Saturday packages (A and C)', () => {
    const result = calculateFeeSummary(['C', 'A']);
    expect(result.estimatedTotal).toBe(980);
    expect(result.hasSameDayOverlap).toBe(true);
    expect(result.overlapDays).toEqual(['Sabtu']);
    expect(result.selectedPackages.map((p) => p.id)).toEqual(['A', 'C']);
  });

  it('flags Sunday overlap and calculates three-package normal estimate', () => {
    const result = calculateFeeSummary(['A', 'B', 'D']);
    expect(result.count).toBe(3);
    expect(result.estimatedTotal).toBe(1470);
    expect(result.hasSameDayOverlap).toBe(true);
    expect(result.overlapDays).toEqual(['Ahad']);
  });

  it('provides a distinct, non-boilerplate synopsis for every subject across all 6 packages', () => {
    const subjects = PACKAGES.flatMap((pkg) => pkg.subjects);
    expect(subjects).toHaveLength(23);
    const openers = new Map<string, number>();
    for (const subject of subjects) {
      expect(subject.synopsis.trim().length).toBeGreaterThan(40);
      const firstTwo = subject.synopsis
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .join(' ')
        .toLowerCase();
      openers.set(firstTwo, (openers.get(firstTwo) ?? 0) + 1);
    }
    for (const [, count] of openers) expect(count).toBeLessThanOrEqual(3);
  });
});

describe('buildWhatsAppUrl', () => {
  it('configures Muallim Saadah Zaini and removes legacy admin numbers', () => {
    expect(ADMIN_CONTACTS).toHaveLength(1);
    expect(ADMIN_CONTACTS[0].name).toBe('Muallim Saadah Zaini');
    expect(ADMIN_CONTACTS[0].phoneRaw).toBe('60133422995');
    const url = buildWhatsAppUrl(ADMIN_CONTACTS[0].phoneRaw, [], 'penuh');
    expect(url).toContain('https://wa.me/60133422995?text=');
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('RM490/pakej (termasuk pendaftaran)');
    expect(decoded).toContain(PROGRAM_INFO.inquiryIntake);
    expect(decoded).not.toContain('Ogos 2026');
  });

  it('encodes selected packages, payment option, and overlap acknowledgment for Muallim Saadah Zaini', () => {
    const message = buildRegistrationMessage(['A', 'C'], 'ansuran');
    expect(message).toContain('Pakej A (Sabtu)');
    expect(message).toContain('Pakej C (Sabtu)');
    expect(message).toContain('secara ansuran');
    expect(message).toContain('rakaman');
    expect(message).toContain('RM490/pakej termasuk pendaftaran');

    const url = buildWhatsAppUrl('+60 13-342 2995', ['A', 'C'], 'ansuran');
    expect(url.startsWith('https://wa.me/60133422995?text=')).toBe(true);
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

  it('includes text unique to the subject synopsis', () => {
    expect(
      filterPackagesByQueryAndDay(PACKAGES, 'semua', 'disiplin teras').map(
        (p) => p.id,
      ),
    ).toEqual(['A']);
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

  it('includes official fee verification wording and normal RM490 rate in registration message', () => {
    const message = buildRegistrationMessage(['A'], 'penuh');
    expect(message).toContain('sahkan jadual, jumlah yuran');
    expect(message).toContain('RM490/pakej termasuk pendaftaran');
    expect(message).not.toMatch(/2026|RM450|RM850/);
  });
});
