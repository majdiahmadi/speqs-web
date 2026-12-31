import {
  ADMIN_CONTACTS,
  PROGRAM_INFO,
  type PaymentMode,
} from '../data/speqsData';
import type { StudyPlan } from './planner';
import { calculateFeeSummary } from './enrollment';

export function studyPlan({
  packageIds,
  recordedIds,
  paymentMode,
}: StudyPlan & { paymentMode: PaymentMode }) {
  const summary = calculateFeeSummary(packageIds);
  const admin = ADMIN_CONTACTS[0];
  const info = PROGRAM_INFO;
  const mode =
    paymentMode === 'penuh'
      ? 'Bayaran penuh'
      : 'Ansuran (' + info.installmentCount + ' kali)';
  return {
    title: 'Pelan pengajian saya',
    subtitle:
      'SPeQS   /   FPQS USIM   /   ' +
      info.inquiryIntake +
      '   /   ' +
      info.duration,
    courses: summary.selectedPackages.map((p) => ({
      title: [
        p.label,
        p.day,
        recordedIds.includes(p.id) ? 'Rakaman' : 'Langsung',
      ].join('   ·   '),
      subjects: p.subjects.map((s) => s.title).join('   /   '),
    })),
    total:
      'RM' +
      (summary.estimatedTotal ?? 0).toLocaleString('en-MY') +
      '   ·   ' +
      mode,
    fee:
      summary.count +
      ' pakej × RM' +
      summary.unitPrice +
      ' termasuk yuran pendaftaran.',
    warning: summary.overlapDays.length
      ? 'Kelas pada hari ' +
        summary.overlapDays.join(' dan ') +
        ' mungkin bertembung.'
      : '',
    note: 'Untuk rujukan sahaja. Sahkan jadual, yuran dan status pendaftaran dengan urus setia.',
    contact: admin.name + '   ·   WhatsApp ' + admin.phoneDisplay,
  };
}
export type PlanDocument = ReturnType<typeof studyPlan>;
