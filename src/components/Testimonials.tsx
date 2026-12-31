import { present, dismiss, panelEvents } from '../utils/motion';
import { MediaImage } from './MediaImage';
import { useLowData } from './ReadingControl';
import { useMobile } from './MobileSheet';
import { MobileRail } from './MobileRail';
import { sitePath } from '../utils/sitePath';
import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Images,
  Maximize2,
  MessageCircle,
  ZoomIn,
  ZoomOut,
  X,
  Quote,
} from 'lucide-react';
import {
  PROGRAM_INFO,
  TESTIMONIALS as quotes,
  type TestimonialItem,
} from '../data/speqsData';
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
      <MobileRail className="memory-grid" label="Foto kenangan">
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
            <MediaImage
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
      </MobileRail>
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

const zoomLevels = [100, 125, 150, 200, 250];

function ParticipantPost({ story }: { story: TestimonialItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0);
  const [failed, setFailed] = useState(false);
  const limited = useLowData();
  const [opened, setOpened] = useState(false);
  const chat = story.source === 'whatsapp';
  const title = chat ? 'Mesej asal WhatsApp' : 'Hantaran peserta';
  const src = sitePath(story.postImage);
  const transcript = story.segments.map((segment) => segment.text).join('');

  function resize(next: number) {
    const area = viewport.current;
    const ratio = zoomLevels[next] / zoomLevels[zoom];
    const x = (area?.scrollLeft ?? 0) * ratio;
    const y = (area?.scrollTop ?? 0) * ratio;
    setZoom(next);
    requestAnimationFrame(() => area?.scrollTo(x, y));
  }

  return (
    <>
      <button
        type="button"
        className="participant-post"
        aria-haspopup="dialog"
        onClick={() => {
          setOpened(true);
          setFailed(false);
          present(dialog.current);
          viewport.current?.scrollTo(0, 0);
        }}
      >
        {chat || limited ? (
          <MessageCircle size={19} aria-hidden="true" />
        ) : (
          <MediaImage
            loading="lazy"
            width="610"
            height="968"
            src={src}
            alt=""
          />
        )}
        {chat ? 'Lihat mesej asal' : 'Lihat hantaran peserta'}
        <Maximize2 size={16} aria-hidden="true" />
      </button>
      <dialog
        {...panelEvents}
        className="post-viewer"
        aria-labelledby="post-title"
        ref={dialog}
        onClose={() => {
          setZoom(0);
          setOpened(false);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dismiss(dialog.current);
        }}
      >
        <div className="post-bar">
          <strong id="post-title">{title}</strong>
          <button
            type="button"
            className="icon-btn"
            aria-label={chat ? 'Tutup mesej' : 'Tutup hantaran'}
            onClick={() => dismiss(dialog.current)}
          >
            <X />
          </button>
        </div>
        <div
          className="post-content"
          ref={viewport}
          role="region"
          aria-label={story.sourceLabel}
          tabIndex={0}
        >
          {!opened ? null : failed ? (
            <p role="status">
              Imej tidak dapat dimuatkan. {transcript} {story.context}
            </p>
          ) : (
            <MediaImage
              loading="lazy"
              src={src}
              style={{ width: zoomLevels[zoom] + '%' }}
              onError={() => setFailed(true)}
              alt={
                chat
                  ? [transcript, story.context].filter(Boolean).join(' ')
                  : transcript + ' Foto sijil penyertaan Pakej B 2026.'
              }
            />
          )}
        </div>
        {!failed && (
          <div className="post-zoom" role="group" aria-label="Zum imej">
            <button
              type="button"
              className="icon-btn"
              aria-label="Kecilkan imej"
              disabled={zoom === 0}
              onClick={() => resize(zoom - 1)}
            >
              <ZoomOut />
            </button>
            <button
              type="button"
              aria-label={zoomLevels[zoom] + '% · Tetapkan semula zum'}
              title="Tetapkan semula zum"
              onClick={() => resize(0)}
            >
              <span aria-live="polite">{zoomLevels[zoom]}%</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Besarkan imej"
              disabled={zoom === zoomLevels.length - 1}
              onClick={() => resize(zoom + 1)}
            >
              <ZoomIn />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}

const storyTitles: Record<string, string> = {
  'sijil-2026': 'Hari sijil tiba',
  t1: 'Belajar bersama dari jauh',
  t2: 'Belajar dengan pensyarah',
  t3: 'Apabila terlepas kelas',
  t4: 'Perkongsian rakaman',
};
export function Testimonials() {
  const limited = useLowData();
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const quote = quotes[current];
  const mobile = useMobile();
  function renderStory(quote: TestimonialItem, active: boolean) {
    return (
      <figure key={quote.id} aria-hidden={active ? undefined : true}>
        <Quote size={30} aria-hidden="true" />
        <blockquote id={active ? 'participant-text' : undefined}>
          {expanded && active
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
        {expanded && active && quote.context && (
          <p className="story-context">{quote.context}</p>
        )}
        <figcaption>
          {quote.intakeLabel} · {quote.packageBadge}
          <small>{quote.sourceLabel}</small>
        </figcaption>
      </figure>
    );
  }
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
          <label className="story-picker">
            <span className="sr-only">Pilih kisah peserta</span>
            <select
              value={current}
              onChange={(e) => move(Number(e.target.value) - current)}
            >
              {quotes.map((q, i) => (
                <option key={q.id} value={i}>
                  {storyTitles[q.id] ?? q.packageBadge}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite" aria-atomic="true">
            {mobile ? (
              <MobileRail
                className="quote-rail"
                label="Kisah peserta"
                initial={current}
                onChange={(i) => {
                  setCurrent(i);
                  setExpanded(false);
                }}
              >
                {quotes.map((item, i) => renderStory(item, i === current))}
              </MobileRail>
            ) : (
              renderStory(quote, true)
            )}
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
          <ParticipantPost key={quote.id} story={quote} />
        </div>
        {!limited && <CeremonyMemories />}
      </div>
    </section>
  );
}
