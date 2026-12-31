import { Headphones, MessageCircle } from 'lucide-react';
import { ADMIN_CONTACTS } from '../data/speqsData';
import { useOffline } from './OfflineBanner';

const answers = [
  [
    'Bagaimana saya bersedia untuk kelas pertama?',
    'Sediakan telefon atau komputer, sambungan internet dan fon telinga jika ada. Selepas mendaftar, semak e-mel termasuk folder spam. Sertai kumpulan WhatsApp pakej anda dan cari pautan kelas daripada urus setia.',
  ],
  [
    'Bagaimana saya masuk ke kelas?',
    'Buka pautan rasmi beberapa minit lebih awal. Jika diminta, masukkan nama anda dan pilih untuk menyertai audio. Matikan mikrofon semasa mendengar. Jika pautan tiada, semak kumpulan pakej yang betul atau hubungi urus setia.',
  ],
  [
    'Suara tidak kedengaran atau internet terputus?',
    'Naikkan kelantangan media dan semak sambungan fon telinga. Cuba keluar dan masuk semula menggunakan pautan yang sama. Jika internet perlahan, matikan kamera dan gunakan audio sahaja jika dibenarkan.',
  ],
  [
    'Bagaimana saya ulang kaji kelas yang terlepas?',
    'Semak makluman tentang rakaman dan nota PDF dalam kumpulan pakej. Jika pautan tidak dapat dibuka, beritahu urus setia nama pakej, subjek dan tarikh kelas. Jangan kongsi kata laluan atau kod pengesahan.',
  ],
] as const;

export function OnlineHelp() {
  const offline = useOffline();
  return (
    <section id="bantuan" className="block-section online-help">
      <div className="wrap split">
        <div>
          <Headphones size={31} aria-hidden="true" />
          <h2>Pertama kali belajar dalam talian?</h2>
          <a
            className="doc"
            href={ADMIN_CONTACTS[0].whatsappBaseUrl}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} /> Minta bantuan melalui WhatsApp
          </a>
          {offline && (
            <p className="warning">
              Tiada internet. Simpan nombor {ADMIN_CONTACTS[0].phoneDisplay}{' '}
              untuk dihubungi kemudian.
            </p>
          )}
        </div>
        <div>
          {answers.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
