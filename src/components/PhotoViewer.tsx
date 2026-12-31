import {
  present,
  dismiss,
  panelEvents,
  gesture,
  committed,
  motionAllowed,
  spring,
} from '../utils/motion';
import { MediaImage } from './MediaImage';
import { useLowData } from './ReadingControl';
import { useMobile } from './MobileSheet';
import { useLayoutEffect, useRef, useState } from 'react';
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
  const drag = useRef<{
    track: ReturnType<typeof gesture>;
    x: number;
    y: number;
  } | null>(null);
  const incoming = useRef({ by: 0, speed: 0 });
  function move(by: number, speed = 0) {
    drag.current = null;
    incoming.current = { by, speed };
    setPosition((i) => (i + by + album.length) % album.length);
  }
  function reset(img: HTMLImageElement) {
    drag.current = null;
    const from = img.style.transform;
    img.style.removeProperty('transform');
    if (from && motionAllowed())
      img.animate([{ transform: from }, { transform: 'none' }], {
        id: 'gallery',
        duration: 250,
        easing: spring(250),
      });
  }
  function zoomed() {
    return (window.visualViewport?.scale ?? 1) > 1;
  }
  useLayoutEffect(() => {
    present(dialog.current);
  }, []);
  // Only load the requested image. Never prefetch the rest of the album.
  useLayoutEffect(() => {
    const img = dialog.current?.querySelector('img');
    const { by, speed } = incoming.current;
    if (!img || !by || !motionAllowed()) return;
    const distance = Math.min(innerWidth * 0.42, 220);
    const duration = speed > 0 ? 290 : 210;
    img.animate(
      [
        {
          transform: 'translateX(' + by * (speed > 0 ? distance : 26) + 'px)',
          opacity: 0.3,
        },
        { transform: 'none', opacity: 1 },
      ],
      { id: 'gallery', duration, easing: spring(duration, speed / distance) },
    );
  }, [src]);
  return (
    <dialog
      {...panelEvents}
      className="photo-dialog"
      aria-label={title}
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dismiss(dialog.current);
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
            dismiss(dialog.current);
          }}
        >
          <X />
        </button>
        <MediaImage
          retry
          key={src}
          src={src}
          alt={caption}
          onTouchCancel={(e) => reset(e.currentTarget)}
          onTouchStart={(e) => {
            const point = e.touches[0];
            if (e.touches.length !== 1 || zoomed())
              return reset(e.currentTarget);
            // Take over an unfinished slide without letting its transform mask the drag.
            const image = e.currentTarget;
            const running =
              image
                .getAnimations?.()
                .filter((motion) => motion.id === 'gallery') ?? [];
            const matrix = getComputedStyle(image).transform;
            let x = 0,
              y = 0;
            if (running.length && matrix !== 'none') {
              const current = new DOMMatrix(matrix);
              x = current.m41;
              y = current.m42;
              running.forEach((motion) => motion.cancel());
              image.style.transform = 'translate(' + x + 'px,' + y + 'px)';
            }
            drag.current = {
              track: gesture(point.clientX, point.clientY, e.timeStamp),
              x,
              y,
            };
          }}
          onTouchMove={(e) => {
            if (!drag.current) return;
            if (e.touches.length !== 1 || zoomed())
              return reset(e.currentTarget);
            const point = e.touches[0];
            const { dx, dy } = drag.current.track(
              point.clientX,
              point.clientY,
              e.timeStamp,
            );
            if (!motionAllowed()) return;
            const horizontal = Math.abs(dx) > Math.abs(dy);
            const x = drag.current.x + (horizontal ? dx : 0);
            const y =
              drag.current.y + (!horizontal && mobile ? Math.max(0, dy) : 0);
            e.currentTarget.style.transform =
              'translate(' + x + 'px,' + y + 'px)';
          }}
          onTouchEnd={(e) => {
            if (!drag.current || zoomed() || e.touches.length)
              return reset(e.currentTarget);
            const point = e.changedTouches[0];
            const { dx, dy, vx, vy } = drag.current.track(
              point.clientX,
              point.clientY,
              e.timeStamp,
            );
            drag.current = null;
            if (
              Math.abs(dx) > Math.abs(dy) &&
              committed(Math.abs(dx), vx * Math.sign(dx), 65)
            ) {
              move(dx > 0 ? -1 : 1, Math.abs(vx));
            } else if (
              mobile &&
              dy > Math.abs(dx) * 1.5 &&
              committed(dy, vy, 95)
            ) {
              reset(e.currentTarget);
              dismiss(dialog.current);
            } else reset(e.currentTarget);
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
