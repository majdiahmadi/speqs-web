import { ProgrammePhotos } from './PhotoViewer';
import {
  BookOpenCheck,
  GraduationCap,
  Laptop,
  NotebookPen,
} from 'lucide-react';
const benefits = [
  [
    Laptop,
    'Belajar dari mana sahaja',
    'Sertai kelas hujung minggu dari rumah. Jika terlepas kelas, tonton rakaman mengikut masa anda.',
  ],
  [
    BookOpenCheck,
    'Nota untuk ulang kaji',
    'Anda menerima nota PDF percuma. Buku rujukan bagi setiap subjek boleh dibeli secara berasingan.',
  ],
  [
    NotebookPen,
    'Latihan tanpa peperiksaan',
    'Uji kefahaman dengan latihan pengukuhan. Tiada peperiksaan atau syarat minimum kehadiran.',
  ],
  [
    GraduationCap,
    'Konvokesyen khas',
    'FPQS menyampaikan sijil penyertaan selepas program. Yuran pengajian merangkumi majlis konvokesyen.',
  ],
] as const;
export function AboutAndBenefits() {
  return (
    <section id="pengenalan" className="block-section">
      <div className="wrap split">
        <div>
          <h2>Belajar bersama USIM</h2>
          <p className="lead">
            SPeQS ialah program pembelajaran sepanjang hayat yang terbuka kepada
            semua, termasuk penjawat awam dan pesara. Tiada had umur atau syarat
            kelayakan akademik.
          </p>
          <p>
            Peserta dari Malaysia, Brunei, Singapura dan Indonesia boleh
            mengikuti kelas dalam talian.
          </p>
          <ProgrammePhotos />
        </div>
        <div className="perks">
          {benefits.map(([Icon, title, body]) => (
            <div key={title}>
              <Icon size={26} />
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
