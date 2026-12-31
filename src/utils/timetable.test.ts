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
    for (const [i, l] of LECTURERS.entries()) {
      const history = profileHistory(l.id);
      expect(history.count).toBe([2, 4, 7, 5, 2][i]);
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
