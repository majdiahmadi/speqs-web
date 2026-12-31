import { useEffect, useState, type ReactNode } from 'react';
import { Check, FileDown, QrCode, ImageDown } from 'lucide-react';
import { PROGRAM_INFO } from '../data/speqsData';
import type { StudyPlan } from '../utils/planner';

function DownloadFile({
  children,
  name,
  create,
}: {
  children: ReactNode;
  name: string;
  create: () => Promise<Blob>;
}) {
  const [status, setStatus] = useState<'idle' | 'busy' | 'error' | 'done'>(
    'idle',
  );
  useEffect(() => {
    if (status !== 'done') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function download() {
    setStatus('busy');
    try {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(await create());
      link.download = name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }
  return (
    <>
      <button
        type="button"
        className="doc"
        onClick={download}
        data-download={status}
        aria-busy={status === 'busy'}
        disabled={status === 'busy'}
      >
        {status === 'done' ? (
          <>
            <Check size={17} /> Muat turun dimulakan
          </>
        ) : status === 'busy' ? (
          'Menyediakan fail…'
        ) : (
          children
        )}
      </button>
      <span className={status === 'error' ? '' : 'sr-only'} role="status">
        {status === 'error'
          ? 'Muat turun gagal. Sila cuba lagi.'
          : status === 'busy'
            ? 'Menyediakan fail…'
            : status === 'done'
              ? 'Muat turun dimulakan.'
              : ''}
      </span>
    </>
  );
}

export function GuideFiles() {
  return (
    <div className="guide-files">
      <DownloadFile
        name="SPeQS-Brosur.pdf"
        create={async () => (await import('../utils/brochure')).brochure()}
      >
        <FileDown size={18} /> Muat turun brosur (PDF)
      </DownloadFile>
      <DownloadFile
        name="SPeQS-QR.png"
        create={async () => (await import('../utils/shareGraphics')).qrPng()}
      >
        <QrCode size={18} /> Muat turun kod QR (PNG)
      </DownloadFile>
      <small>
        Senarai subjek disemak pada{' '}
        <time dateTime={PROGRAM_INFO.syllabusReviewed}>
          {new Intl.DateTimeFormat('ms-MY', {
            dateStyle: 'long',
            timeZone: 'UTC',
          }).format(new Date(PROGRAM_INFO.syllabusReviewed))}
        </time>{' '}
        berdasarkan silibus SPeQS.
      </small>
    </div>
  );
}

export function PlanCard({ plan }: { plan: StudyPlan }) {
  return (
    <DownloadFile
      key={JSON.stringify(plan)}
      name={'SPeQS-Pilihan-' + plan.packageIds.join('-') + '.png'}
      create={async () =>
        (await import('../utils/shareGraphics')).planCard(plan)
      }
    >
      <ImageDown size={18} /> Muat turun kad pilihan (PNG)
    </DownloadFile>
  );
}
