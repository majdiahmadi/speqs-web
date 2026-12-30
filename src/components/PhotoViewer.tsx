import { sitePath } from '../utils/sitePath';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Images } from 'lucide-react';

type Album = readonly (readonly [string, string])[];
const campus: Album = [
  [sitePath('images/kenangan.webp'), 'Peserta bergambar pada hari konvokesyen'],
  [sitePath('images/perarakan.webp'), 'Barisan peserta menuju ke dewan'],
  [sitePath('images/hadirin.webp'), 'Hadirin mengikuti majlis di dewan'],
  [sitePath('images/bicara.webp'), 'Sesi bicara di pentas konvokesyen'],
  [sitePath('images/sijil.webp'), 'Penyampaian sijil kepada peserta'],
  [sitePath('images/bersama.webp'), 'Gambar kenangan di dewan konvokesyen'],
];

export function PhotoViewer({
  title,
  album,
  index,
  onClose,
}: {
  title: string;
  album: Album;
  index: number;
  onClose: () => void;
}) {
  const [position, setPosition] = useState(index);
  const dialog = useRef<HTMLDialogElement>(null);
  const [src, caption] = album[position];
  const start = useRef<{ x: number; y: number } | null>(null);
  function move(by: number) {
    setPosition((i) => (i + by + album.length) % album.length);
  }
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      className="photo-dialog"
      aria-label={title}
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      }}
    >
      <div>
        <button
          className="icon-btn"
          aria-label="Tutup galeri"
          onClick={() => {
            dialog.current?.close();
          }}
        >
          <X />
        </button>
        <img
          key={src}
          src={src}
          alt={caption}
          onTouchStart={(e) => {
            start.current =
              e.touches.length === 1
                ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
                : null;
          }}
          onTouchEnd={(e) => {
            if (start.current === null) return;
            const dx = e.changedTouches[0].clientX - start.current.x;
            const dy = e.changedTouches[0].clientY - start.current.y;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy))
              move(dx > 0 ? -1 : 1);
            start.current = null;
          }}
        />
        <div className="row">
          <button
            className="icon-btn"
            aria-label="Foto sebelumnya"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {position + 1} / {album.length} · {caption}
          </span>
          <button
            className="icon-btn"
            aria-label="Foto seterusnya"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </dialog>
  );
}
export function ProgrammePhotos() {
  const [open, setOpen] = useState(false);
  return (
    <figure className="programme-photos">
      <button aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <img
          src={campus[0][0]}
          alt={campus[0][1]}
          loading="lazy"
          width="600"
          height="338"
        />
        <span>
          <Images size={19} /> Galeri SPeQS
        </span>
      </button>
      <figcaption>
        Foto ·{' '}
        <a
          href="https://sites.google.com/view/speqs/"
          target="_blank"
          rel="noreferrer"
        >
          Pusat Komunikasi Strategik USIM
        </a>
      </figcaption>
      {open && (
        <PhotoViewer
          album={campus}
          title="Galeri SPeQS"
          index={0}
          onClose={() => setOpen(false)}
        />
      )}
    </figure>
  );
}
