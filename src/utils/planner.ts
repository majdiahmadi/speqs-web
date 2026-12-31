import { PACKAGES, type PackageId, type ScheduleDay } from '../data/speqsData';

export const days: ScheduleDay[] = ['Sabtu', 'Ahad'];
export const byId = Object.fromEntries(
  PACKAGES.map((p) => [p.id, p]),
) as Record<PackageId, (typeof PACKAGES)[number]>;
export const learningFocus: Record<PackageId, string> = {
  A: 'Kenali makhraj huruf, sejarah pengumpulan al-Quran dan cara menilai hadis.',
  B: 'Teliti hukum waqaf, kaedah tafsir dan cara menjejaki sumber hadis.',
  C: 'Kaji kemukjizatan al-Quran, kritikan orientalis dan sumber hukum syarak.',
  D: 'Hayati ayat hukum dan penyucian jiwa serta kenali asas qiraat.',
  E: 'Dalami qiraat dan hubungkan hadis dengan penemuan sains serta isu semasa.',
  F: 'Kaitkan amalan harian dan kehidupan berkeluarga dengan hadis dan sirah.',
};

// Subject IDs keep every recommendation traceable to the syllabus.
export const interests = [
  { label: 'Tajwid dan bacaan', subjects: ['b-tajwid-lanjutan', 'a-tajwid'] },
  {
    label: 'Tafsir dan tadabbur',
    subjects: ['b-tafsir', 'e-tadabbur', 'd-ahkam'],
  },
  {
    label: 'Hadis dan takhrij',
    subjects: [
      'b-takhrij',
      'a-ulum-hadith',
      'd-fitan',
      'e-isu-semasa',
      'f-keluarga',
    ],
  },
  {
    label: 'Sirah dan hukum',
    subjects: ['c-sirah', 'f-fiqh-sirah', 'd-ahkam'],
  },
  {
    label: 'Qiraat dan mushaf',
    subjects: ['d-qiraat-intro', 'e-qiraat-lanjutan', 'f-rasm'],
  },
  { label: 'Amalan dan keluarga', subjects: ['f-keluarga', 'd-tazkiyah'] },
  { label: 'Sains dan isu semasa', subjects: ['e-sains'] },
  {
    label: 'Kemukjizatan dan kajian al-Quran',
    subjects: ['c-ijaz', 'c-orientalis'],
  },
  { label: 'Belum pasti', subjects: [] },
];
const subjectIndex = new Map(
  PACKAGES.flatMap((p) =>
    p.subjects.map(
      (subject) => [subject.id, { id: p.id, title: subject.title }] as const,
    ),
  ),
);

export interface StudyPlan {
  packageIds: PackageId[];
  recordedIds: PackageId[];
}

export function normalizePlan(
  ids: PackageId[],
  recorded: PackageId[] = [],
): StudyPlan {
  const live = new Set<ScheduleDay>();
  const recordedIds: PackageId[] = [];
  for (const id of new Set(ids)) {
    const day = byId[id].day;
    if (recorded.includes(id) || live.has(day)) recordedIds.push(id);
    else live.add(day);
  }
  return {
    packageIds: PACKAGES.filter((p) => ids.includes(p.id)).map((p) => p.id),
    recordedIds: recordedIds.sort(),
  };
}

export function toggleCourse(plan: StudyPlan, id: PackageId) {
  const ids = plan.packageIds.includes(id)
    ? plan.packageIds.filter((i) => i !== id)
    : [...plan.packageIds, id];
  return normalizePlan(ids, plan.recordedIds);
}

export function toggleMode(plan: StudyPlan, id: PackageId) {
  if (!plan.packageIds.includes(id)) return plan;
  if (plan.recordedIds.includes(id)) {
    // Prioritise the chosen live class over any other class on that day.
    return normalizePlan(
      [id, ...plan.packageIds],
      plan.recordedIds.filter((x) => x !== id),
    );
  }
  return normalizePlan(plan.packageIds, [...plan.recordedIds, id]);
}

export interface Preferences {
  level: 'new' | 'familiar';
  interest: number;
  day: ScheduleDay | 'both';
  mode: 'live' | 'mixed' | 'recorded';
  count: number;
}

export function comparisonPair(
  hash: string,
): [PackageId, PackageId] | undefined {
  const match = /^#banding-([A-F])-([A-F])$/.exec(hash);
  if (!match || match[1] === match[2]) return;
  return [match[1] as PackageId, match[2] as PackageId];
}

export function suggest(preferences: Preferences) {
  const { level, interest, day, mode, count } = preferences;
  const matches = interests[interest].subjects.map((id) =>
    subjectIndex.get(id)!,
  );
  const available = (id: PackageId) => day === 'both' || byId[id].day === day;
  const matchedIds = matches.map((m) => m.id);
  // Keep a specific interest ahead of general foundations for single-package searches.
  const order = new Set<PackageId>();
  if (level === 'new' && (matchedIds.includes('A') || !matches.length))
    order.add('A');
  for (const id of matchedIds) order.add(id);
  if (level === 'new') order.add('A');
  for (const p of PACKAGES) if (available(p.id)) order.add(p.id);
  for (const p of PACKAGES) order.add(p.id);
  const picks: PackageId[] = [];
  const recorded: PackageId[] = [];
  for (const id of order) {
    const canAttend =
      mode !== 'recorded' &&
      available(id) &&
      !picks.some((x) => byId[x].day === byId[id].day);
    if (!canAttend && mode === 'live') continue;
    if (!canAttend) recorded.push(id);
    picks.push(id);
    if (picks.length >= count) break;
  }
  return {
    plan: normalizePlan(picks, recorded),
    missedInterest:
      matches.length > 0 && !matches.some((m) => picks.includes(m.id))
        ? byId[matches[0].id]
        : undefined,
    suggestions: picks.map((id) => {
      const subject = matches.find((m) => m.id === id);
      const reason = subject
        ? 'Subjek yang sepadan dengan minat anda ialah ' + subject.title + '.'
        : level === 'new' && id === 'A'
          ? 'Pakej asas untuk peserta yang baru bermula.'
          : matches.length
            ? 'Pilihan tambahan di luar bidang utama anda.'
            : learningFocus[id];
      return { id, reason };
    }),
  };
}
