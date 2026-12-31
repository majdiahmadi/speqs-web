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

export function filterPackagesByQueryAndDay(
  packages: SpeqsPackage[],
  dayFilter: 'semua' | ScheduleDay,
  query: string,
): SpeqsPackage[] {
  const normalizedQuery = normalizeSearchText(
    sanitizeSearchQuery(query).trim(),
  );

  return packages.filter((pkg) => {
    if (dayFilter !== 'semua' && pkg.day !== dayFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableText = [
      pkg.label,
      pkg.dayLabel,
      pkg.summary,
      ...pkg.subjects.flatMap((subject) => [
        subject.title,
        subject.synopsis,
        ...subject.topics,
      ]),
    ]
      .map(normalizeSearchText)
      .join(' ');

    return searchableText.includes(normalizedQuery);
  });
}

export function subjectMatchesQuery(
  subjectTitle: string,
  topics: string[],
  query: string,
): boolean {
  const normalizedQuery = normalizeSearchText(query.trim());
  if (!normalizedQuery) return false;
  return [subjectTitle, ...topics].some((text) =>
    normalizeSearchText(text).includes(normalizedQuery),
  );
}
