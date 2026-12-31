import { describe, expect, it } from 'vitest';
import {
  sessions,
  historicalClashes,
  findSessions,
  groupSessions,
  profileHistory,
  weeks,
} from './timetable';
import { PACKAGES, LECTURERS } from '../data/speqsData';
const ids = PACKAGES.map((p) => p.id);
describe('Archived 2026 timetable', () => {
  it('includes each printed weekend and subject with both hours in order', () => {
    expect(sessions).toHaveLength(192);
    expect(weeks).toHaveLength(16);
    expect(new Set(sessions.map((s) => s.subject)).size).toBe(23);
    for (const p of PACKAGES) {
      const selected = sessions.filter((s) => s.pkg === p.id);
      const dates = groupSessions(selected);
      expect(dates).toHaveLength(16);
      for (const [i, date] of dates.entries()) {
        const expected = new Date(
          Date.UTC(2026, 7, (p.day === 'Sabtu' ? 29 : 30) + i * 7),
        );
        expect(date.date).toBe(expected.toISOString().slice(0, 10));
        expect(date.day).toBe(p.day);
        expect(date.packages[0][1].map((s) => s.slot)).toEqual([0, 1]);
        for (const s of date.packages[0][1]) {
          expect(s.week).toBe(i + 1);
          expect(s.page).toBeGreaterThan(0);
          expect(s.topic.length).toBeGreaterThan(0);
          expect(s.lecturer).toBeTruthy();
        }
      }
    }
  });
  it('keeps week seven on page two of package B and the August start', () => {
    const b = findSessions('', 7, ['B'], 'Ahad');
    expect(b[0]).toMatchObject({
      date: '2026-10-11',
      lecturer: 'Dr. Hayati',
      page: 2,
    });
    expect(b[1].lecturer).toBe('Dr. Nur Afifi');
    expect(findSessions('', 1, ['B'], '')[0].date).toBe('2026-08-30');
  });
  it('counts distinct simultaneous slots and keeps weekends apart', () => {
    expect(historicalClashes(['A', 'B'])).toHaveLength(0);
    expect(historicalClashes(['A', 'C'])).toHaveLength(32);
    expect(historicalClashes(['A', 'C', 'E'])).toHaveLength(32);
    expect(historicalClashes(ids)).toHaveLength(64);
    expect(historicalClashes(['D', 'F'])[0].map((s) => s.pkg)).toEqual([
      'D',
      'F',
    ]);
  });
  it('finds a lecturer by short name and full profile name', () => {
    const counts: Record<string, number> = {
      'ahmad-sanusi': 2,
      'muhammad-arif': 4,
      'shamsul-hakim': 7,
      'sobri-ellias': 5,
      'anuar-hasin': 2,
      'mohd-zohdi': 8,
      'mohd-fauzi': 2,
      'muhammad-fawwaz': 4,
      'muhammad-hafiz': 5,
      'mahyuddin-hashim': 4,
      'mohd-yusuf': 1,
      noornajihan: 4,
      nurulwahidah: 6,
      'robiatul-adawiyah': 4,
      'a-irwan': 3,
      'abd-muhaimin': 5,
      'abdulloh-salaeh': 4,
      'hayati-hussin': 6,
      'helimy-aris': 3,
      kauthar: 2,
      maisarah: 7,
      'mohd-nor-adzhar': 9,
      'mohd-zahir': 6,
      'muhammad-yusry': 3,
      nidzamuddin: 5,
      norazman: 2,
      norzulaili: 0,
      'nur-afifi': 7,
      'nur-atiqah': 5,
      shumsudin: 3,
      'siti-mardhiyah': 2,
      'syed-chaedar': 4,
      zainora: 8,
      zulhilmi: 1,
      walid: 3,
      zamrie: 3,
    };
    for (const l of LECTURERS) {
      const history = profileHistory(l.id);
      expect(history.count, l.id).toBe(counts[l.id]);
      if (!history.count) {
        expect(l.timetableName).toBeUndefined();
        continue;
      }
      for (const name of [l.name, history.name]) {
        const matches = findSessions(name, 0, ids, '');
        expect(matches).toHaveLength(history.count);
        expect(matches.every((s) => s.profileId === l.id)).toBe(true);
      }
    }
  });
  it('combines topic, date, spelling and package filters', () => {
    expect(findSessions('hukum idgham', 7, ['B'], 'Ahad')).toHaveLength(1);
    expect(findSessions('hadis', 0, ids, '')).toEqual(
      findSessions('Hadith', 0, ids, ''),
    );
    expect(findSessions('hadis', 0, ['A'], 'Ahad')).toEqual([]);
    expect(findSessions('ijaz', 0, ['C'], 'Sabtu').length).toBeGreaterThan(0);
  });
});
