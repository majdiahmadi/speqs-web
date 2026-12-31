import {
  PACKAGES,
  PROGRAM_INFO,
  type PackageId,
  type PaymentMode,
  type ScheduleDay,
  type SpeqsPackage,
} from '../data/speqsData';
import { MAX_SEARCH_LENGTH } from './storage';

export interface FeeSummary {
  count: number;
  selectedPackages: SpeqsPackage[];
  unitPrice: number;
  estimatedTotal: number | null;
  saturdayPackages: SpeqsPackage[];
  sundayPackages: SpeqsPackage[];
  hasSameDayOverlap: boolean;
  overlapDays: ScheduleDay[];
}

export function sortPackageIds(ids: PackageId[]): PackageId[] {
  const order: PackageId[] = ['A', 'B', 'C', 'D', 'E', 'F'];
  const unique = Array.from(new Set(ids));
  return unique.sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

export function calculateFeeSummary(
  selectedPackageIds: PackageId[],
): FeeSummary {
  const sortedIds = sortPackageIds(selectedPackageIds);
  const selectedPackages = sortedIds
    .map((id) => PACKAGES.find((pkg) => pkg.id === id))
    .filter((pkg): pkg is SpeqsPackage => Boolean(pkg));

  const count = selectedPackages.length;
  const unitPrice = PROGRAM_INFO.pricing.normalSingle;
  const estimatedTotal = count > 0 ? count * unitPrice : null;

  const saturdayPackages = selectedPackages.filter(
    (pkg) => pkg.day === 'Sabtu',
  );
  const sundayPackages = selectedPackages.filter((pkg) => pkg.day === 'Ahad');

  const overlapDays: ScheduleDay[] = [];
  if (saturdayPackages.length > 1) overlapDays.push('Sabtu');
  if (sundayPackages.length > 1) overlapDays.push('Ahad');

  return {
    count,
    selectedPackages,
    unitPrice,
    estimatedTotal,
    saturdayPackages,
    sundayPackages,
    hasSameDayOverlap: overlapDays.length > 0,
    overlapDays,
  };
}

export function buildRegistrationMessage(
  selectedPackageIds: PackageId[],
  paymentMode: PaymentMode,
  recordedIds?: PackageId[],
): string {
  const summary = calculateFeeSummary(selectedPackageIds);

  const intro =
    PROGRAM_INFO.intakeStatus === 'closed'
      ? 'Assalamualaikum, saya ingin bertanya tentang ambilan SPeQS seterusnya selepas ' +
        PROGRAM_INFO.inquiryIntake +
        '.'
      : 'Assalamualaikum, saya ingin bertanya tentang SPeQS bagi ambilan ' +
        PROGRAM_INFO.inquiryIntake +
        '.';
  if (!summary.count && paymentMode === 'penuh')
    return (
      intro +
      ' Boleh kongsikan jadual, pengesahan yuran normal RM' +
      PROGRAM_INFO.pricing.normalSingle +
      '/pakej (termasuk pendaftaran) dan pautan pendaftaran rasmi?'
    );
  const selected = summary.selectedPackages
    .map(
      (p) =>
        p.label +
        ' (' +
        p.day +
        (recordedIds
          ? ', ' + (recordedIds.includes(p.id) ? 'rakaman' : 'langsung')
          : '') +
        ')',
    )
    .join(', ');
  return [
    intro,
    selected && 'Pilihan saya ialah ' + selected + '.',
    'Saya berminat dengan ' +
      (paymentMode === 'penuh'
        ? 'bayaran penuh.'
        : 'bayaran secara ansuran. Boleh kongsikan jumlah dan tarikh setiap ansuran?'),
    (summary.hasSameDayOverlap ||
      recordedIds?.some((id) => selectedPackageIds.includes(id))) &&
      'Boleh sahkan cara mengakses rakaman kelas?',
    'Boleh sahkan jadual, jumlah yuran (kadar normal RM' +
      PROGRAM_INFO.pricing.normalSingle +
      '/pakej termasuk pendaftaran) dan pautan pendaftaran rasmi? Terima kasih.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppUrl(
  adminPhone: string,
  selectedPackageIds: PackageId[],
  paymentMode: PaymentMode,
  recordedIds?: PackageId[],
): string {
  const digits = adminPhone.replace(/\D/g, '');
  const message = buildRegistrationMessage(
    selectedPackageIds,
    paymentMode,
    recordedIds,
  );
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function sanitizeSearchQuery(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .slice(0, MAX_SEARCH_LENGTH);
}

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/hadith/g, 'hadis')
    .replace(/[-\s]+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘'"]/g, '');
}

// Match terms within one field. A title in one subject must not complete
// a different subject's title (e.g. Asas Takhrij and Tajwid Lanjutan).
function searchable(text: string) {
  return normalizeSearchText(text)
    .replace(/\b(?:al ?quran|qur an|koran)\b/g, 'quran')
    .replace(/\b(?:hadeeth|hadits|hadisth)\b/g, 'hadis')
    .replace(/\b(?:qiraah|kiraat)\b/g, 'qiraat')
    .replace(/\b(?:e mel|email)\b/g, 'emel')
    .replace(/\b(?:pautan|link)\b/g, 'pautan')
    .replace(/\b(?:konvo|konvokesyen)\b/g, 'konvokesyen')
    .replace(/\b(?:yuran|bayaran|harga)\b/g, 'bayar');
}

export function matchesSearch(query: string, ...fields: string[]) {
  const terms = searchable(sanitizeSearchQuery(query).trim())
    .split(/\s+/)
    .filter(Boolean);
  if (!terms.length) return false;
  const specific = terms.filter(
    (t) => !['kelas', 'kursus', 'subjek', 'dan'].includes(t),
  );
  const required = specific.length ? specific : terms;
  return fields.some((field) => {
    const text = searchable(field);
    return required.every((t) =>
      t.length === 1 ? text.split(/\s+/).includes(t) : text.includes(t),
    );
  });
}

export function filterPackagesByQueryAndDay(
  packages: SpeqsPackage[],
  dayFilter: 'semua' | ScheduleDay,
  query: string,
): SpeqsPackage[] {
  return packages.filter((pkg) => {
    if (dayFilter !== 'semua' && pkg.day !== dayFilter) return false;
    return (
      !query.trim() ||
      matchesSearch(
        query,
        pkg.label,
        pkg.dayLabel,
        ...pkg.subjects.flatMap((s) => [s.title, s.synopsis, ...s.topics]),
        ...pkg.summary.split(/,| dan /),
      )
    );
  });
}

export function subjectMatchesQuery(
  subjectTitle: string,
  topics: string[],
  query: string,
) {
  return matchesSearch(query, subjectTitle, ...topics);
}

export function subjectEnquiry(pkg: SpeqsPackage, index: number) {
  const subject = pkg.subjects[index];
  const intake =
    PROGRAM_INFO.intakeStatus === 'closed'
      ? 'ambilan seterusnya'
      : 'ambilan ' + PROGRAM_INFO.inquiryIntake;
  return (
    'Assalamualaikum, saya ingin bertanya tentang subjek ' +
    subject.title +
    ' (' +
    pkg.label +
    ', ' +
    pkg.day +
    ') bagi ' +
    intake +
    ' SPeQS. Apakah asas yang diperlukan dan bilakah kelas dijadualkan? Terima kasih.'
  );
}

export function overlapAdvice(summary: FeeSummary, recordings: PackageId[]) {
  return summary.overlapDays
    .map((day) => {
      const items = summary.selectedPackages.filter((p) => p.day === day);
      const live = items.find((p) => !recordings.includes(p.id));
      const replay = items
        .filter((p) => recordings.includes(p.id))
        .map((p) => p.id);
      return (
        'Pakej ' +
        items.map((p) => p.id).join(', ') +
        ' pada hari ' +
        day +
        ' mungkin bertembung. ' +
        (live
          ? 'Pelan anda memilih ' +
            live.label +
            ' secara langsung dan Pakej ' +
            replay.join(', ') +
            ' melalui rakaman.'
          : 'Semua kelas pada hari ini dipilih sebagai rakaman.')
      );
    })
    .join(' ');
}
