import { useState } from 'react';
import { PROGRAM_INFO, type PaymentMode } from '../data/speqsData';
import type { StudyPlan } from '../utils/planner';
import { calculateFeeSummary } from '../utils/enrollment';
import { byId } from '../utils/planner';

export function RegistrationChecklist({
  packageIds,
  recordedIds,
  paymentMode,
}: StudyPlan & { paymentMode: PaymentMode }) {
  const [done, setDone] = useState<string[]>([]);
  const summary = calculateFeeSummary(packageIds);
  const tasks = [
    'Sahkan tarikh dan waktu kelas untuk Pakej ' +
      packageIds.join(', ') +
      ' dengan urus setia.',
    ...(recordedIds.length
      ? [
          'Semak cara mendapatkan rakaman untuk Pakej ' +
            recordedIds.join(', ') +
            '.',
        ]
      : []),
    'Sahkan jumlah RM' +
      summary.estimatedTotal?.toLocaleString('en-MY') +
      ' termasuk pendaftaran' +
      (paymentMode === 'ansuran'
        ? ' serta jumlah dan tarikh setiap ansuran.'
        : '.'),
    ...(PROGRAM_INFO.intakeStatus === 'enquiries'
      ? ['Minta tarikh pembukaan dan tarikh tutup pendaftaran.']
      : []),
    'Lengkapkan pendaftaran melalui pautan rasmi apabila pendaftaran dibuka.',
    'Semak e-mel pengesahan, termasuk folder spam.',
    ...packageIds.map(
      (id) =>
        'Sertai kumpulan WhatsApp ' +
        byId[id].label +
        ' (' +
        byId[id].day +
        ').',
    ),
  ];
  return (
    <details className="registration-checklist">
      <summary>
        Senarai semak pendaftaran <span aria-hidden="true">+</span>
      </summary>
      <strong role="status">
        {done.length} daripada {tasks.length} selesai
      </strong>
      <div className="progress-track" aria-hidden="true">
        <span
          style={{ transform: 'scaleX(' + done.length / tasks.length + ')' }}
        />
      </div>
      <small>
        Untuk rujukan sendiri. Tanda akan dipadam apabila pilihan berubah atau
        halaman dimuat semula.
      </small>
      {tasks.map((task) => (
        <label key={task}>
          <input
            type="checkbox"
            checked={done.includes(task)}
            onChange={(e) =>
              setDone(
                e.target.checked
                  ? [...done, task]
                  : done.filter((t) => t !== task),
              )
            }
          />
          {task}
        </label>
      ))}
      <small>Menanda senarai ini tidak menghantar pendaftaran.</small>
    </details>
  );
}
