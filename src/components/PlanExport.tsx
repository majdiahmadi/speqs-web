import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Printer } from 'lucide-react';
import type { PaymentMode } from '../data/speqsData';
import type { StudyPlan } from '../utils/planner';
import { studyPlan } from '../utils/studyPlan';

export function PlanExport(props: StudyPlan & { paymentMode: PaymentMode }) {
  const plan = studyPlan(props);
  const [state, setState] = useState<'ready' | 'busy' | 'error'>('ready');
  async function download() {
    setState('busy');
    try {
      const { planPdf } = await import('../utils/planPdf');
      const url = URL.createObjectURL(await planPdf(plan));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'SPeQS-Pelan-' + props.packageIds.join('-') + '.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setState('ready');
    } catch {
      setState('error');
    }
  }
  function print() {
    document.body.classList.add('print-plan');
    try {
      window.print();
    } finally {
      document.body.classList.remove('print-plan');
    }
  }
  return (
    <>
      <div className="plan-export">
        <button className="doc" onClick={download} disabled={state === 'busy'}>
          <Download size={17} />
          {state === 'busy' ? 'Menyediakan PDF…' : 'Muat turun pelan (PDF)'}
        </button>
        <button className="doc" onClick={print}>
          <Printer size={17} />
          Cetak pelan
        </button>
      </div>
      {state === 'error' && (
        <p role="alert">
          PDF tidak dapat dimuat turun. Cuba cetak pelan dan pilih Simpan
          sebagai PDF.
        </p>
      )}
      {createPortal(
        <article className="plan-paper">
          <strong>{plan.subtitle}</strong>
          <h2>{plan.title}</h2>
          <h3>{plan.total}</h3>
          <p>{plan.fee}</p>
          {plan.courses.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.subjects}</p>
            </div>
          ))}
          <strong>{plan.warning}</strong>
          <p>{plan.note}</p>
          <strong>{plan.contact}</strong>
        </article>,
        document.body,
      )}
    </>
  );
}
