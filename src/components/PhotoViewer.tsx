import { MediaImage } from './MediaImage';
import { useLowData } from './ReadingControl';
import { useMobile } from './MobileSheet';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Images } from 'lucide-react';
import {
  INTRO_GALLERY_IDS,
  getConvocationPhotos,
  still,
} from '../data/convocation';
import { PROGRAM_INFO } from '../data/speqsData';

type Album = readonly (readonly [string, string])[];
const introPhotos = getConvocationPhotos(INTRO_GALLERY_IDS);
const introAlbum: Album = introPhotos.map(
  (photo) => [still(photo.id), photo.caption] as const,
);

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
  const mobile = useMobile();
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
        <MediaImage
          retry
          key={src}
          src={src}
          alt={caption}
          onTouchCancel={() => {
            start.current = null;
          }}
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
            else if (
              mobile &&
              dy > 85 &&
              dy > Math.abs(dx) * 1.5 &&
              (window.visualViewport?.scale ?? 1) <= 1
            )
              dialog.current?.close();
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
            {position + 1} / {album.length}
            <span className="sr-only"> · {caption}</span>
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
  const limited = useLowData();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <figure className="programme-photos">
      {limited ? (
        <button
          className="doc"
          aria-haspopup="dialog"
          onClick={() => setOpenIndex(0)}
        >
          <Images size={18} />
          Lihat foto program
        </button>
      ) : (
        <div className="programme-mosaic">
          {introPhotos.slice(0, 3).map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              aria-haspopup="dialog"
              aria-label={
                i === 0
                  ? 'Lihat ' + introPhotos.length + ' foto · ' + photo.caption
                  : 'Lihat foto · ' + photo.caption
              }
              onClick={() => setOpenIndex(i)}
            >
              <MediaImage
                src={still(photo.id, i !== 0)}
                alt={photo.caption}
                loading="lazy"
                decoding="async"
                width={i === 0 ? 1600 : 600}
                height={i === 0 ? 1067 : 400}
              />
              {i === 0 && (
                <span>
                  <Images size={17} aria-hidden="true" /> {introPhotos.length}{' '}
                  foto
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      <figcaption>
        <a
          href={PROGRAM_INFO.officialLinks.convocationFacebook}
          target="_blank"
          rel="noreferrer"
        >
          Facebook FPQS USIM
        </a>
      </figcaption>
      {openIndex !== null && (
        <PhotoViewer
          album={introAlbum}
          title="Galeri SPeQS"
          index={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </figure>
  );
}
