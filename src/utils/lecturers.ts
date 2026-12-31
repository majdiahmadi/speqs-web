import { LECTURERS, PACKAGES } from '../data/speqsData';
import { normalizeSearchText, sanitizeSearchQuery } from './enrollment';

const subjects = new Map(
  PACKAGES.flatMap((p) => p.subjects.map((s) => [s.id, s.title] as const)),
);

function searchWords(text: string) {
  return normalizeSearchText(text)
    .replace(/\b(?:mohd|muhammad|mohammad|muhamad|mohamed)\b/g, 'mohd')
    .replace(/\bpm\b/g, 'prof madya')
    .replace(/\bust\b/g, 'ustaz')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const index = LECTURERS.map((person) => ({
  person,
  text: searchWords(
    [
      person.name,
      person.timetableName,
      person.expertise,
      ...person.subjects.map((id) => subjects.get(id)),
    ].join(' '),
  ),
}));

export function findLecturers(query: string) {
  const terms = searchWords(sanitizeSearchQuery(query)).split(' ');
  return index
    .filter(({ text }) => terms.every((term) => text.includes(term)))
    .map(({ person }) => person);
}
