import { sitePath } from '../utils/sitePath';
import { Brand } from './Navbar';
import { useOffline } from './OfflineBanner';
import { ADMIN_CONTACTS, PROGRAM_INFO as info } from '../data/speqsData';
import { buildWhatsAppUrl } from '../utils/enrollment';
export function Footer({ home = '' }: { home?: string }) {
  const offline = useOffline();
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
          <a href={home + '#bantuan'}>Bantuan kelas dalam talian</a>
          <a href={home + '#soalan-lazim'}>Soalan lazim</a>
        </div>
        <div>
          <h3>WhatsApp urus setia</h3>
          {offline && (
            <small>Hubungi apabila sambungan internet kembali.</small>
          )}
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
          <details className="privacy-note">
            <summary>Privasi dan data</summary>
            <p>
              GitHub Pages mengehoskan laman ini dan boleh merekodkan alamat IP.
              Laman ini tidak menggunakan penjejak analitik.
            </p>
            <p>
              Pilihan pakej, rakaman dan kaedah bayaran disimpan dalam sesi tab
              ini. Jika anda memilih untuk menyimpannya bagi lawatan seterusnya,
              pengguna lain pada pelayar yang sama boleh melihatnya. Tekan
              “Kosongkan” dalam bahagian Pilihan anda untuk memadamkan simpanan. Anda boleh
              mengundur perubahan terakhir sehingga halaman dimuat semula.
            </p>
            <p>
              Tema, mod bacaan dan tetapan jimat data disimpan dalam pelayar.
              Anda boleh memadamkan data laman melalui tetapan pelayar.
            </p>
            <p>
              Apabila anda membuka pautan WhatsApp, draf mesej disertakan dalam
              alamat pautan dan mungkin tersimpan dalam sejarah pelayar. YouTube
              dimuatkan apabila anda memilih untuk memainkan video YouTube.
              Perkhidmatan luar mempunyai dasar privasi masing-masing.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}
