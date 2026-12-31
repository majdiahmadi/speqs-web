import { PROGRAM_INFO } from '../data/speqsData';
const labels = {
  enquiries: 'Pertanyaan ambilan',
  open: 'Pendaftaran dibuka',
  closed: 'Pendaftaran ditutup',
};
export function Intake() {
  return (
    <span className="intake" data-status={PROGRAM_INFO.intakeStatus}>
      {labels[PROGRAM_INFO.intakeStatus]} {PROGRAM_INFO.inquiryIntake}
    </span>
  );
}
