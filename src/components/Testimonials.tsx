import { sitePath } from '../utils/sitePath';
import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Images,
  Maximize2,
  X,
  Quote,
} from 'lucide-react';
import { PROGRAM_INFO, TESTIMONIALS as quotes } from '../data/speqsData';
import {
  ARCHIVE_ONLY_PHOTOS,
  TESTIMONIAL_MEMORY_IDS,
  getConvocationPhotos,
  still,
} from '../data/convocation';
import { PhotoViewer } from './PhotoViewer';

const memories = getConvocationPhotos(TESTIMONIAL_MEMORY_IDS);
const album = memories.map(
  (photo) => [still(photo.id), photo.caption] as const,
);

function CeremonyMemories() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <div className="memory-gallery">
      <div className="memory-grid">
        {memories.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            aria-haspopup="dialog"
            aria-label={
              i === 0
                ? 'Lihat ' +
                  memories.length +
                  ' foto kenangan · ' +
                  photo.caption
                : 'Lihat foto · ' + photo.caption
            }
            onClick={() => setIndex(i)}
          >
            <img
              loading="lazy"
              decoding="async"
              width={i ? 600 : 1600}
              height={i ? 400 : 1067}
              alt={photo.caption}
              src={still(photo.id, i !== 0)}
            />
            {i === 0 && (
              <span>
                <Images size={17} aria-hidden="true" /> {memories.length} foto
                kenangan
              </span>
            )}
          </button>
        ))}
      </div>
      <small className="memory-credit">
        <a href={sitePath('konvokesyen/#galeri')}>
          Lihat {ARCHIVE_ONLY_PHOTOS.length} lagi foto
        </a>{' '}
        ·{' '}
        <a
          href={PROGRAM_INFO.officialLinks.convocationFacebook}
          target="_blank"
          rel="noreferrer"
        >
          Facebook FPQS USIM
        </a>
      </small>
      {index !== null && (
        <PhotoViewer
          album={album}
          title="Galeri konvokesyen 2026"
          index={index}
          onClose={() => setIndex(null)}
        />
      )}
    </div>
  );
}

function ParticipantPost({
  file,
  transcript,
}: {
  file: string;
  transcript: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const src = sitePath(file);
  return (
    <>
      <button
        type="button"
        className="participant-post"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <img loading="lazy" width="610" height="968" src={src} alt="" />
        <span>
          Lihat hantaran peserta <Maximize2 size={16} />
        </span>
      </button>
      <dialog
        className="post-viewer"
        aria-label="Hantaran peserta di Facebook"
        ref={dialog}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="row">
          <strong>Hantaran peserta</strong>
          <button
            type="button"
            className="icon-btn"
            aria-label="Tutup hantaran"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <img
          loading="lazy"
          src={src}
          width="610"
          height="968"
          alt={transcript + ' Foto sijil penyertaan Pakej B 2026.'}
        />
        <span className="sr-only">Nama peserta dan tandatangan dirahsiakan.</span>
      </dialog>
    </>
  );
}

export function Testimonials() {
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const quote = quotes[current];
  function move(by: number) {
    setExpanded(false);
    setCurrent((i) => (i + by + quotes.length) % quotes.length);
  }
  return (
    <section
      id="testimoni"
      className="block-section stories"
      aria-labelledby="voices"
    >
      <div className="wrap story-layout">
        <div className="reader">
          <div className="row">
            <h2 id="voices">Suara peserta</h2>
            <div className="controls">
              <button
                className="icon-btn"
                aria-label="Testimoni sebelumnya"
                onClick={() => move(-1)}
              >
                <ArrowLeft />
              </button>
              {current + 1} / {quotes.length}
              <button
                className="icon-btn"
                aria-label="Testimoni seterusnya"
                onClick={() => move(1)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <figure key={quote.id}>
              <Quote size={30} aria-hidden="true" />
              <blockquote id="participant-text">
                {expanded
                  ? quote.segments.map((seg, i) =>
                      seg.arabic ? (
                        <span lang="ar" dir="rtl" key={i}>
                          {seg.text}
                        </span>
                      ) : (
                        seg.text
                      ),
                    )
                  : quote.excerpt}
              </blockquote>
              <figcaption>
                {quote.intakeLabel} · {quote.packageBadge}
                <small>{quote.sourceLabel}</small>
              </figcaption>
            </figure>
          </div>
          <button
            className="doc read-story"
            aria-controls="participant-text"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Ringkaskan' : 'Baca selanjutnya'}{' '}
            <ChevronDown size={18} />
          </button>
          {quote.postImage && (
            <ParticipantPost
              file={quote.postImage}
              transcript={quote.segments
                .map((segment) => segment.text)
                .join('')}
            />
          )}
        </div>
        <CeremonyMemories />
      </div>
    </section>
  );
}
