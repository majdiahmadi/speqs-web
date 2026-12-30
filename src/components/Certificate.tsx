import { useRef, useState } from 'react';
import { ArrowUpRight, ZoomIn, ZoomOut, X } from 'lucide-react';
import { certificateSubjects } from '../data/speqsData';
import { sitePath } from '../utils/sitePath';

const image = sitePath('images/sijil-pakej-b.webp');

export function Certificate() {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(false);
  function open() {
    dialog.current?.showModal();
  }
  return (
    <section
      className="block-section certificate"
      id="sijil"
      aria-labelledby="certificate-title"
    >
      <div className="wrap certificate-layout">
        <div className="certificate-intro">
          <h2 id="certificate-title">Sijil penyertaan SPeQS</h2>
          <p className="lead">
            FPQS USIM mengeluarkan sijil penyertaan yang menyenaraikan pakej,
            subjek dan tempoh pengajian anda.
          </p>
        </div>
        <button
          className="certificate-preview"
          onClick={open}
          aria-label="Buka contoh sijil Pakej B 2026"
          aria-haspopup="dialog"
        >
          <img
            loading="lazy"
            src={image}
            alt="Contoh sijil penyertaan USIM bagi Pakej B tahun 2026"
            width={592}
            height={760}
          />
          <span>
            <ZoomIn size={21} />
          </span>
        </button>
        <div className="certificate-info">
          <h3>
            Pakej B <span>· 2026</span>
          </h3>
          <p>
            <time dateTime="2026-08-29">29 Ogos</time> hingga{' '}
            <time dateTime="2026-12-13">13 Disember 2026</time>
          </p>
          <ul aria-label="Subjek pada sijil dan pautan ke silibus">
            {certificateSubjects.map(([id, title]) => (
              <li key={id}>
                <a href={'#subjek-' + id}>
                  {title}
                  <ArrowUpRight size={16} />
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn"
            aria-haspopup="dialog"
            onClick={open}
          >
            <ZoomIn size={19} />
            Besarkan sijil
          </button>
          <small>
            Nama peserta dan tandatangan pada contoh ini dirahsiakan.
          </small>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="certificate-dialog"
        aria-label="Contoh sijil penyertaan"
        onClose={() => setZoom(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="certificate-toolbar">
          <button
            className="doc"
            onClick={() => {
              setZoom(!zoom);
              requestAnimationFrame(() => {
                const box = viewport.current;
                if (box)
                  box.scrollTo((box.scrollWidth - box.clientWidth) / 2, 0);
              });
            }}
          >
            {zoom ? (
              <>
                <ZoomOut size={19} />
                Sijil penuh
              </>
            ) : (
              <>
                <ZoomIn size={19} />
                Zum masuk
              </>
            )}
          </button>
          <button
            className="icon-btn"
            onClick={() => dialog.current?.close()}
            aria-label="Tutup contoh sijil"
          >
            <X />
          </button>
        </div>
        <div
          className="certificate-scroll"
          ref={viewport}
          tabIndex={zoom ? 0 : undefined}
          role="region"
          aria-label="Paparan sijil"
          data-zoom={zoom}
        >
          <img
            loading="lazy"
            src={image}
            width={592}
            height={760}
            alt="Sijil penyertaan FPQS USIM untuk empat subjek Pakej B, 29 Ogos hingga 13 Disember 2026. Nama peserta dan tandatangan dirahsiakan."
          />
        </div>
      </dialog>
    </section>
  );
}
