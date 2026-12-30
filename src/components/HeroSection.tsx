import { sitePath } from '../utils/sitePath';
import {
  CalendarDays,
  MonitorPlay,
  BookOpen,
  GraduationCap,
  ArrowDown,
  Play,
  Landmark,
} from 'lucide-react';
import { PACKAGES, TOTAL_SUBJECT_COUNT } from '../data/speqsData';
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
export function HeroSection() {
  return (
    <section id="atas" aria-labelledby="program">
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
            <p>
              Belajar al-Quran dan Sunnah secara dalam talian bersama pensyarah
              Fakulti Pengajian Quran dan Sunnah (FPQS), USIM.
            </p>
            <div className="actions">
              <a className="btn ts-button" href="#pakej-topik">
                Teroka Pakej <ArrowDown size={19} />
              </a>
              <a href="#konvokesyen" className="watch">
                <span>
                  <Play size={14} fill="currentColor" />
                </span>{' '}
                Video Konvokesyen
              </a>
            </div>
          </div>
        </div>
        <img
          className="scene"
          src={sitePath('images/pengajian.webp')}
          width="1942"
          height="809"
          fetchPriority="high"
          alt="Al-Quran di atas rehal kayu"
        />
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
