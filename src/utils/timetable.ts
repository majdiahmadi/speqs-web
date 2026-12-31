import { timetableRows } from '../data/timetable2026';
import { LECTURERS, type PackageId, type ScheduleDay } from '../data/speqsData';
import { normalizeSearchText } from './enrollment';

export const archiveId = 'jadual-2026';
export const hours = ['9.00 – 10.00 pagi', '10.00 – 11.00 pagi'];
export const weeks = Array.from(new Set(timetableRows.map((row) => row[1])));

// Match the short names actually printed in the timetable. A match is
// evidence of a scheduled class, not confirmation of attendance.
const byPrintedName = new Map(
  LECTURERS.flatMap((person) =>
    person.timetableName ? [[person.timetableName, person] as const] : [],
  ),
);

function printedName(lecturer: string) {
  // The PDFs vary the titles and give Shumsudin's surname in just one slot.
  const name = lecturer.replace(/^.*?\bDr\.?\s+/, '');
  return name === 'Shumsudin Yabi' ? 'Shumsudin' : name;
}

export function dayOf(date: string): ScheduleDay {
  return new Date(date).getUTCDay() === 6 ? 'Sabtu' : 'Ahad';
}

function searchKey(text: string) {
  return normalizeSearchText(text).replace(/[^a-z0-9]/g, '');
}

export const sessions = timetableRows.flatMap(
  ([pkg, week, date, page, ...classes]) =>
    classes.map(([subject, topic, lecturer], slot) => {
      const profile = byPrintedName.get(printedName(lecturer));
      return {
        pkg,
        week,
        date,
        page,
        slot,
        subject,
        topic,
        lecturer,
        profileId: profile?.id,
        day: dayOf(date),
        search: searchKey([subject, topic, lecturer, profile?.name].join(' ')),
      };
    }),
);
export type Session = (typeof sessions)[number];

export function profileHistory(id: string) {
  const matches = sessions.filter((s) => s.profileId === id);
  return {
    name: LECTURERS.find((person) => person.id === id)?.timetableName ?? '',
    subjects: [...new Set(matches.map((s) => s.subject))],
    count: matches.length,
  };
}

export function findSessions(
  query: string,
  week: number,
  packages: readonly PackageId[],
  day: string,
) {
  const terms = query.trim().split(/\s+/).map(searchKey).filter(Boolean);
  return sessions.filter(
    (s) =>
      (!week || s.week === week) &&
      packages.includes(s.pkg) &&
      (!day || s.day === day) &&
      terms.every((t) => s.search.includes(t)),
  );
}

export function groupSessions(results: Session[]) {
  const dates = new Map<string, Map<PackageId, Session[]>>();
  for (const item of results) {
    const packages = dates.get(item.date) ?? new Map<PackageId, Session[]>();
    if (!dates.has(item.date)) dates.set(item.date, packages);
    const lessons = packages.get(item.pkg) ?? [];
    lessons.push(item);
    packages.set(item.pkg, lessons);
  }
  return [...dates].map(([date, packages]) => ({
    date,
    packages: [...packages],
    day: dayOf(date),
  }));
}

// Each printed column is an hour. Count a date/time once, even for three
// simultaneous packages. Do not infer future conflicts from these records.
export function historicalClashes(ids: readonly PackageId[]) {
  const slots = new Map<string, Session[]>();
  for (const s of sessions) {
    if (!ids.includes(s.pkg)) continue;
    const key = s.date + '-' + s.slot;
    const group = slots.get(key) ?? [];
    group.push(s);
    slots.set(key, group);
  }
  return [...slots.values()].filter((group) => group.length > 1);
}
