import { sitePath } from '../utils/sitePath';
import { Brand } from './Navbar';
import { ADMIN_CONTACTS, PROGRAM_INFO as info } from '../data/speqsData';
import { buildWhatsAppUrl } from '../utils/enrollment';
export function Footer({ home = '' }: { home?: string }) {
  return (
    <footer>
      <div className="wrap">
        <div>
          <Brand href={home + '#atas'} />
          <p>
            {info.organizer}
            <br />
            {info.university}
            <br />
            {info.address}
          </p>
          <p lang="ar" dir="rtl">
            {info.organizerArabic}
          </p>
        </div>
        <div>
          <h3>Maklumat program</h3>
          <a href={home + '#pengenalan'}>Pengenalan</a>
          <a href={home + '#pakej-topik'}>Pakej pengajian</a>
          <a href={home + '#jadual-2026'}>Arkib jadual 2026</a>
          <a href={home + '#perjalanan'}>Perjalanan peserta</a>
          <a href={home + '#yuran-daftar'}>Yuran dan pendaftaran</a>
          <a href={sitePath('konvokesyen/')}>Arkib konvokesyen</a>
          <a href={home + '#testimoni'}>Testimoni</a>
          <a href={home + '#soalan-lazim'}>Soalan lazim</a>
        </div>
        <div>
          <h3>WhatsApp urus setia</h3>
          {ADMIN_CONTACTS.map((a) => (
            <a
              key={a.id}
              target="_blank"
              rel="noreferrer"
              href={buildWhatsAppUrl(a.phoneRaw, [], 'penuh')}
            >
              {a.name} · {a.phoneDisplay}
            </a>
          ))}
          <a
            href="https://sites.google.com/view/speqs/"
            target="_blank"
            rel="noreferrer"
          >
            Laman rasmi SPeQS
          </a>
        </div>
      </div>
    </footer>
  );
}
