import { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  ClipboardList,
  Mail,
  MessagesSquare,
  MonitorPlay,
  BookOpenCheck,
  GraduationCap,
} from 'lucide-react';
const journey = [
  {
    label: 'Pendaftaran',
    icon: ClipboardList,
    title: 'Sahkan pilihan dengan urus setia',
    body: 'Pilih pakej dan semak jadual hujung minggu. Minta pengesahan yuran, waktu kelas dan pautan rasmi melalui WhatsApp. Lengkapkan pendaftaran melalui pautan tersebut.',
    href: '#yuran-daftar',
    link: 'Semak pendaftaran',
  },
  {
    label: 'Pengesahan',
    icon: Mail,
    title: 'Semak e-mel pengesahan',
    body: 'Selepas mendaftar, cari e-mel pengesahan di peti masuk dan folder spam. Jika masih tiada, hubungi urus setia untuk menyemak pendaftaran anda.',
    href: '#yuran-daftar',
    link: 'Hubungi urus setia',
  },
  {
    label: 'WhatsApp',
    icon: MessagesSquare,
    title: 'Sertai kumpulan pakej anda',
    body: 'Sertai kumpulan WhatsApp bagi setiap pakej yang diambil. Jika anda membayar secara ansuran, urus setia akan berkongsi pautan bayaran seterusnya selepas minggu pertama kelas.',
    href: '#soalan-lazim',
    link: 'Lihat soalan lazim',
  },
  {
    label: 'Kelas',
    icon: MonitorPlay,
    title: 'Ikuti kelas hujung minggu',
    body: 'Sertai kelas dalam talian pada hari Sabtu atau Ahad sepanjang 16 minggu. Jika waktu dua kelas bertembung, ikuti satu secara langsung dan satu lagi melalui rakaman.',
    href: '#bantuan',
    link: 'Panduan masuk kelas',
  },
  {
    label: 'Ulang kaji',
    icon: BookOpenCheck,
    title: 'Ulang kaji mengikut masa anda',
    body: 'Tonton semula rakaman, rujuk nota PDF dan cuba latihan pengukuhan. Program ini tiada peperiksaan atau syarat minimum kehadiran.',
    href: '#pakej-topik',
    link: 'Semak silibus',
  },
  {
    label: 'Konvokesyen',
    icon: GraduationCap,
    title: 'Raikan tamat pengajian',
    body: 'Selepas program tamat, urus setia akan berkongsi butiran majlis konvokesyen dalam kumpulan WhatsApp. Yuran program merangkumi majlis penyampaian sijil penyertaan.',
    href: '#konvokesyen',
    link: 'Tonton sorotan',
  },
];
export function StudentJourney() {
  const [current, setCurrent] = useState(0);
  const item = journey[current];
  return (
    <section
      className="block-section tint journey"
      id="perjalanan"
      aria-labelledby="journey-title"
    >
      <div className="wrap">
        <div className="row">
          <h2 id="journey-title">Perjalanan peserta</h2>
          <div className="controls">
            <button
              className="icon-btn"
              disabled={current === 0}
              aria-label="Langkah sebelumnya"
              onClick={() => setCurrent(current - 1)}
            >
              <ArrowLeft />
            </button>
            {current + 1} / {journey.length}
            <button
              className="icon-btn"
              disabled={current === journey.length - 1}
              aria-label="Langkah seterusnya"
              onClick={() => setCurrent(current + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="milestones"
          role="group"
          aria-label="Peringkat pengajian"
        >
          {journey.map(({ label, icon: Icon }, i) => (
            <button
              key={label}
              aria-pressed={current === i}
              aria-controls="journey-detail"
              onClick={() => setCurrent(i)}
            >
              <span>
                <Icon size={23} strokeWidth={1.8} />
              </span>
              {label}
            </button>
          ))}
        </div>
        <div
          key={current}
          className="journey-detail"
          id="journey-detail"
          aria-live="polite"
          aria-atomic="true"
        >
          <h3>{item.title}</h3>
          <div>
            <p>{item.body}</p>
            <a className="doc" href={item.href}>
              {item.link} <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
