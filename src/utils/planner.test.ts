import { describe, expect, it } from 'vitest';
import {
  normalizePlan,
  toggleCourse,
  toggleMode,
  suggest,
  interests,
  byId,
  type Preferences,
} from './planner';
import { buildRegistrationMessage, buildWhatsAppUrl } from './enrollment';
import { parseStoredSelection } from './storage';
const initial: Preferences = {
  level: 'new',
  interest: 0,
  day: 'both',
  mode: 'mixed',
  count: 2,
};
describe('package finder', () => {
  it('prioritises the basics for beginners and advanced tajwid for experienced students', () => {
    expect(suggest(initial).suggestions[0].id).toBe('A');
    expect(suggest({ ...initial, level: 'familiar' }).suggestions[0].id).toBe(
      'B',
    );
  });
  it('never schedules an unavailable live class or fills a live-only request with recordings', () => {
    for (const day of ['Sabtu', 'Ahad', 'both'] as const) {
      for (const mode of ['live', 'mixed', 'recorded'] as const) {
        for (let interest = 0; interest < interests.length; interest++) {
          const { plan } = suggest({
            ...initial,
            interest,
            day,
            mode,
            count: 6,
          });
          const live = plan.packageIds
            .filter((id) => !plan.recordedIds.includes(id))
            .map((id) => byId[id].day);
          expect(new Set(live).size).toBe(live.length);
          if (day !== 'both') expect(live.every((d) => d === day)).toBe(true);
          if (mode === 'live') expect(plan.recordedIds).toEqual([]);
          else expect(plan.packageIds).toHaveLength(6);
          if (mode === 'recorded') expect(live).toEqual([]);
        }
      }
    }
  });
  it('explains and prioritises relevant subjects', () => {
    const { suggestions } = suggest({
      ...initial,
      level: 'familiar',
      interest: 5,
      count: 1,
    });
    expect(suggestions[0].id).toBe('F');
    expect(suggestions[0].reason).toContain('Kekeluargaan');
  });
});
describe('subject matching', () => {
  it('points to a real subject for every listed interest', () => {
    for (const [interest, item] of interests.entries()) {
      if (!item.subjects.length) continue;
      const result = suggest({
        ...initial,
        level: 'familiar',
        interest,
        count: 1,
      });
      const { id, reason } = result.suggestions[0];
      expect(
        byId[id].subjects.some((subject) => reason.includes(subject.title)),
      ).toBe(true);
    }
  });
  it('flags a timetable that excludes every subject match', () => {
    const result = suggest({
      ...initial,
      level: 'familiar',
      interest: 6,
      mode: 'live',
      day: 'Ahad',
    });
    expect(result.missedInterest?.id).toBe('E');
    expect(result.suggestions[0].reason).toContain('di luar');
  });
});
describe('study plan', () => {
  it('keeps the first pick live even if an earlier letter is added', () => {
    const plan = toggleCourse(normalizePlan(['C', 'B']), 'A');
    expect(plan).toEqual({ packageIds: ['A', 'B', 'C'], recordedIds: ['A'] });
    expect(toggleMode(plan, 'A').recordedIds).toEqual(['C']);
    expect(toggleCourse(plan, 'A').recordedIds).toEqual([]);
  });
  it('preserves an explicitly all-recorded plan and removes unselected recordings', () => {
    const parsed = parseStoredSelection(
      JSON.stringify({
        packageIds: ['D', 'A'],
        recordedIds: ['A', 'D', 'E', '<x>'],
      }),
    );
    expect(
      normalizePlan(parsed.packageIds, parsed.recordedIds).recordedIds,
    ).toEqual(['A', 'D']);
  });
  it('restores older saved choices without discarding the payment mode', () => {
    const parsed = parseStoredSelection(
      JSON.stringify({ packageIds: ['A', 'C'], paymentMode: 'ansuran' }),
    );
    expect(
      normalizePlan(parsed.packageIds, parsed.recordedIds).recordedIds,
    ).toEqual(['C']);
    expect(parsed.paymentMode).toBe('ansuran');
  });
  it('keeps preview and WhatsApp link identical with an individual recording request', () => {
    const text = buildRegistrationMessage(['E'], 'penuh', ['E']);
    expect(text).toContain('Pakej E (Sabtu, rakaman)');
    expect(text).toContain('mengakses rakaman');
    expect(
      new URL(
        buildWhatsAppUrl('60123', ['E'], 'penuh', ['E']),
      ).searchParams.get('text'),
    ).toEqual(text);
  });
});
