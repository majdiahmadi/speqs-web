import type { StudyPlan } from '../utils/planner';
import { calculateFeeSummary } from '../utils/enrollment';
import { sitePath } from '../utils/sitePath';
import {
  CalendarDays,
  MonitorPlay,
  BookOpen,
  GraduationCap,
  ArrowDown,
  Compass,
  Landmark,
} from 'lucide-react';
import { useLowData } from './ReadingControl';
import { Intake } from './Intake';
import { PACKAGES, PROGRAM_INFO, TOTAL_SUBJECT_COUNT } from '../data/speqsData';
const facts = [
  { icon: CalendarDays, title: '16 minggu', detail: 'Sabtu atau Ahad' },
  {
    icon: MonitorPlay,
    title: 'Dalam talian',
    detail: 'Kelas langsung & rakaman',
  },
  {
    icon: BookOpen,
    title: PACKAGES.length + ' pakej',
    detail: TOTAL_SUBJECT_COUNT + ' subjek pengajian',
  },
  {
    icon: GraduationCap,
    title: 'Sijil penyertaan',
    detail: 'Dikeluarkan oleh FPQS, USIM',
  },
];
function SavedPlan({ plan }: { plan: StudyPlan }) {
  const fees = calculateFeeSummary(plan.packageIds);
  const days = Array.from(new Set(fees.selectedPackages.map((p) => p.day)));
  return (
    <aside className="saved-plan" aria-label="Pelan tersimpan">
      <div className="wrap">
        <div>
          <strong>Pelan tersimpan · Pakej {plan.packageIds.join(', ')}</strong>
          <small>
            {days.join(' dan ')} ·{' '}
            {[
              plan.packageIds.length > plan.recordedIds.length &&
                plan.packageIds.length - plan.recordedIds.length + ' langsung',
              plan.recordedIds.length > 0 &&
                plan.recordedIds.length + ' rakaman',
            ]
              .filter(Boolean)
              .join(' · ')}{' '}
            · RM{fees.estimatedTotal?.toLocaleString('en-MY')}
          </small>
        </div>
        <div>
          <a className="doc" href="#jadual">
            Ubah pilihan
          </a>
          <a className="btn" href="#pilihan">
            Semak pelan
          </a>
        </div>
      </div>
    </aside>
  );
}

export function HeroSection({
  onFind,
  savedPlan,
}: {
  onFind: () => void;
  savedPlan?: StudyPlan;
}) {
  const limited = useLowData();
  return (
    <section id="atas" aria-labelledby="program">
      {savedPlan && <SavedPlan plan={savedPlan} />}
      <div className="hero">
        <div className="wrap">
          <div className="intro">
            <div className="university">
              <Landmark size={20} /> Universiti Sains Islam Malaysia
            </div>
            <h1 id="program">
              Pensijilan Pengajian
              <br />
              Al-Quran <span>&amp;</span> Sunnah
            </h1>
            <p>Belajar dalam talian bersama pensyarah FPQS USIM.</p>
            <a href="#yuran-daftar" className="offer">
              <Intake />
              <span>
                <strong>RM{PROGRAM_INFO.pricing.normalSingle}</strong> setiap
                pakej, termasuk pendaftaran
              </span>
            </a>
            <div className="actions">
              <button
                className="btn ts-button"
                onClick={onFind}
                aria-haspopup="dialog"
              >
                <Compass size={19} /> Cari pakej saya
              </button>
              <a href="#pakej-topik" className="watch">
                Semua pakej <ArrowDown size={17} />
              </a>
            </div>
          </div>
        </div>
        {!limited && (
          <img
            className="scene"
            src={sitePath('images/pengajian.webp')}
            width="1942"
            height="809"
            fetchPriority="high"
            alt="Al-Quran di atas rehal kayu"
          />
        )}
      </div>
      <div className="facts">
        <dl className="wrap">
          {facts.map(({ icon: Icon, title, detail }) => (
            <div key={title}>
              <dt>
                <Icon size={34} strokeWidth={1.55} aria-hidden="true" />
                {title}
              </dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
