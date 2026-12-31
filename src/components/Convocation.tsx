import { PROGRAM_INFO } from '../data/speqsData';
import { sitePath } from '../utils/sitePath';
import { ReadingControl } from './ReadingControl';
import { PhotoViewer } from './PhotoViewer';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import {
  ARCHIVE_ONLY_PHOTOS,
  CEREMONY_STORY_CHAPTERS,
  CONVOCATION_PHOTOS,
  PHOTO_THEME_LABELS,
  formatTime,
  getConvocationPhotos,
  still,
  readRecording,
  recordings,
  type PhotoTheme,
  type Recording,
} from '../data/convocation';
import { loadTheme, saveTheme } from '../utils/storage';
import { Brand } from './Navbar';
import { Footer } from './Footer';
import { OfflineBanner } from './OfflineBanner';

const watchUrl = (id: string, at = 0) =>
  'https://www.youtube.com/watch?v=' + id + (at ? '&t=' + at + 's' : '');
const date = '19 Disember 2026';
function Player({
  recording,
  at = 0,
  poster,
  start = false,
  home = false,
}: {
  recording: Recording;
  at?: number;
  poster: string;
  start?: boolean;
  home?: boolean;
}) {
  const [playing, setPlaying] = useState(start);
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const { youtube, label, duration } = recording;
  const title =
    label + ' · Konvokesyen SPeQS' + (at ? ' · ' + formatTime(at) : '');
  const [offline, setOffline] = useState(
    start && !!youtube && !navigator.onLine,
  );
  const url = watchUrl(youtube ?? '', at);
  if (youtube && recording.chapters.length)
    return (
      <div className="cinema">
        <div className="screen">
          <a target="_blank" rel="noreferrer" href={url}>
            <span className="sr-only">Tonton di YouTube </span>
            <img src={still(poster)} alt="" width="1280" height="720" />
            <span className="play-mark">
              <Play size={24} fill="currentColor" />
            </span>
            <span className="film-label">
              {label}
              <small>{at ? formatTime(at) : duration}</small>
            </span>
          </a>
        </div>
        <div className="film-tools">
          <a
            className="doc"
            href={watchUrl(youtube)}
            target="_blank"
            rel="noreferrer"
          >
            Rakaman penuh di YouTube <ExternalLink size={15} />
          </a>
          <a className="doc" href="#bab">
            Pilih bab <ChevronRight size={16} />
          </a>
        </div>
      </div>
    );
  function stop() {
    setPlaying(false);
    setFailed(false);
    setOffline(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return (
    <div className="cinema">
      <div className="screen">
        {!playing || offline || failed ? (
          <button
            ref={trigger}
            onClick={() => {
              setOffline(!!youtube && !navigator.onLine);
              setFailed(false);
              setPlaying(true);
            }}
          >
            <span className="sr-only">Mainkan </span>
            <img
              loading={home ? 'lazy' : 'eager'}
              src={still(poster)}
              alt=""
              width="1280"
              height="720"
            />
            <span className="play-mark">
              <Play size={24} fill="currentColor" />
            </span>
            <span className="film-label">
              {label}
              <small>{at ? 'Dari ' + formatTime(at) : duration}</small>
            </span>
          </button>
        ) : youtube ? (
          <iframe
            src={
              'https://www.youtube-nocookie.com/embed/' +
              youtube +
              '?autoplay=1&rel=0&playsinline=1&start=' +
              at
            }
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            controls
            autoPlay
            playsInline
            aria-label={title}
            poster={still(poster)}
            src={sitePath('konvo/sorotan-2026.mp4')}
            onError={() => setFailed(true)}
          >
            <track
              kind="captions"
              srcLang="ms"
              label="Bahasa Melayu"
              src={sitePath('konvo/sorotan.vtt')}
            />
          </video>
        )}
      </div>
      {(youtube || playing) && (
        <div className="film-tools">
          {youtube && (
            <a className="doc" href={url} target="_blank" rel="noreferrer">
              Tonton di YouTube <ExternalLink size={15} />
            </a>
          )}
          {playing && (
            <button className="doc" onClick={stop}>
              <X size={17} />
              Tutup video
            </button>
          )}
        </div>
      )}
      {(offline || failed) && (
        <p role="alert">
          Video tidak dapat dimuatkan. Semak sambungan internet dan cuba lagi.
        </p>
      )}
    </div>
  );
}

function FacultyHighlights() {
  return (
    <a
      className="doc faculty-film"
      href={PROGRAM_INFO.officialLinks.convocationFacebook}
      target="_blank"
      rel="noreferrer"
    >
      Sorotan FPQS di Facebook <ExternalLink size={16} />
    </a>
  );
}

const storyPhotos = CEREMONY_STORY_CHAPTERS.flatMap((chapter) =>
  getConvocationPhotos(chapter.photoIds),
);
const storyAlbum = storyPhotos.map(
  (photo) => [still(photo.id), photo.caption] as const,
);
const storyIndexById = new Map(storyPhotos.map((photo, i) => [photo.id, i]));

function CeremonyUniqueness() {
  const [activeId, setActiveId] = useState<PhotoTheme>(
    CEREMONY_STORY_CHAPTERS[0].id,
  );
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const activeChapter =
    CEREMONY_STORY_CHAPTERS.find((chapter) => chapter.id === activeId) ??
    CEREMONY_STORY_CHAPTERS[0];
  const chapterPhotos = getConvocationPhotos(activeChapter.photoIds);
  const [lead, ...companions] = chapterPhotos;

  function openPhoto(id: string) {
    setViewerIndex(storyIndexById.get(id) ?? 0);
  }

  return (
    <div className="wrap ceremony-story">
      <div className="story-intro">
        <div>
          <h3>Satu pentas, pelbagai generasi</h3>
        </div>
        <p>
          Daripada detik mengemaskan jubah hingga sesi bergambar, lihat cara
          peserta pelbagai usia meraikan hari konvokesyen mereka.
        </p>
      </div>

      <div
        className="story-tabs"
        role="group"
        aria-label="Tema keunikan konvokesyen"
      >
        {CEREMONY_STORY_CHAPTERS.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            aria-pressed={chapter.id === activeChapter.id}
            onClick={() => setActiveId(chapter.id)}
          >
            {chapter.tabLabel}
          </button>
        ))}
      </div>

      <div className="story-stage" key={activeChapter.id}>
        <button
          type="button"
          className="story-hero"
          aria-haspopup="dialog"
          aria-label={'Besarkan foto · ' + lead.caption}
          onClick={() => openPhoto(lead.id)}
        >
          <img
            src={still(lead.id)}
            alt=""
            loading="lazy"
            decoding="async"
            width="1600"
            height="1067"
          />
          <span className="story-hero-caption">
            <span>{lead.caption}</span>
            <Maximize2 size={16} aria-hidden="true" />
          </span>
        </button>

        <div className="story-aside">
          <div className="story-essay" aria-live="polite">
            <h4>{activeChapter.heading}</h4>
            <p>{activeChapter.summary}</p>
          </div>

          <div className="story-pair">
            {companions.map((photo) => (
              <figure key={photo.id} className="story-thumb-item">
                <button
                  type="button"
                  className="story-thumb"
                  aria-haspopup="dialog"
                  aria-label={'Besarkan foto · ' + photo.caption}
                  onClick={() => openPhoto(photo.id)}
                >
                  <img
                    src={still(photo.id, true)}
                    alt={photo.caption}
                    loading="lazy"
                    decoding="async"
                    width="600"
                    height="400"
                  />
                  <Maximize2 size={15} aria-hidden="true" />
                </button>
                <figcaption className="story-thumb-caption">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className="story-archive-link">
        <a className="doc" href={sitePath('konvokesyen/#galeri')}>
          Lihat {ARCHIVE_ONLY_PHOTOS.length} lagi foto di arkib{' '}
          <ArrowRight size={17} />
        </a>
      </div>

      {viewerIndex !== null && (
        <PhotoViewer
          album={storyAlbum}
          index={viewerIndex}
          title="Keunikan Konvokesyen SPeQS 2026"
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}

export function Convocation() {
  return (
    <section className="block-section" id="konvokesyen">
      <div className="wrap split ceremony">
        <div>
          <span className="film-date">Konvokesyen SPeQS · 2026</span>
          <h2>Raikan kejayaan anda bersama USIM</h2>
          <p className="lead">
            Dari kelas dalam talian ke pentas konvokesyen. Saksikan detik
            peserta pelbagai generasi menerima sijil penyertaan bersama keluarga
            dan warga FPQS.
          </p>
          <a className="doc" href={sitePath('konvokesyen/')}>
            Rakaman penuh dan galeri <ArrowRight size={18} />
          </a>
        </div>
        <div>
          <Player
            recording={recordings[0]}
            poster={recordings[0].poster}
            home
          />
          <FacultyHighlights />
        </div>
      </div>
      <CeremonyUniqueness />
    </section>
  );
}

const themeOrder: readonly PhotoTheme[] = [
  'generasi',
  'keluarga',
  'rohani',
  'pentas',
];
const themeCounts: Record<PhotoTheme, number> = {
  generasi: CONVOCATION_PHOTOS.filter((p) => p.theme === 'generasi').length,
  keluarga: CONVOCATION_PHOTOS.filter((p) => p.theme === 'keluarga').length,
  rohani: CONVOCATION_PHOTOS.filter((p) => p.theme === 'rohani').length,
  pentas: CONVOCATION_PHOTOS.filter((p) => p.theme === 'pentas').length,
};

function Gallery() {
  const [activeTheme, setActiveTheme] = useState<
    'tambahan' | 'semua' | PhotoTheme
  >('tambahan');
  const [index, setIndex] = useState<number | null>(null);
  const visiblePhotos =
    activeTheme === 'tambahan'
      ? ARCHIVE_ONLY_PHOTOS
      : activeTheme === 'semua'
        ? CONVOCATION_PHOTOS
        : CONVOCATION_PHOTOS.filter((photo) => photo.theme === activeTheme);
  const visibleAlbum = visiblePhotos.map(
    (photo) => [still(photo.id), photo.caption] as const,
  );

  return (
    <section className="block-section wrap gallery">
      <span className="film-date">{date}</span>
      <h2>Galeri konvokesyen</h2>
      <p className="gallery-intro">
        {ARCHIVE_ONLY_PHOTOS.length} foto tambahan melengkapkan kisah di halaman
        utama. Pilih “Semua” untuk melihat keseluruhan album.
      </p>
      <div
        className="switches gallery-filters"
        role="group"
        aria-label="Tapis foto mengikut tema"
      >
        <button
          type="button"
          aria-pressed={activeTheme === 'tambahan'}
          onClick={() => setActiveTheme('tambahan')}
        >
          Foto tambahan ({ARCHIVE_ONLY_PHOTOS.length})
        </button>
        <button
          type="button"
          aria-pressed={activeTheme === 'semua'}
          onClick={() => setActiveTheme('semua')}
        >
          Semua ({CONVOCATION_PHOTOS.length})
        </button>
        {themeOrder.map((theme) => (
          <button
            key={theme}
            type="button"
            aria-pressed={activeTheme === theme}
            onClick={() => setActiveTheme(theme)}
          >
            {PHOTO_THEME_LABELS[theme]} ({themeCounts[theme]})
          </button>
        ))}
      </div>
      <div className="frames">
        {visiblePhotos.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            className={i === 0 ? 'is-lead' : undefined}
            onClick={() => setIndex(i)}
            aria-label={'Besarkan foto · ' + photo.caption}
          >
            <img
              loading="lazy"
              decoding="async"
              alt={photo.caption}
              src={still(photo.id, i !== 0)}
              width={photo.originalJpeg ? 2048 : i === 0 ? 1600 : 600}
              height={photo.originalJpeg ? 1365 : i === 0 ? 1067 : 400}
            />
            <Maximize2 size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
      <p>
        {CONVOCATION_PHOTOS.length} foto pilihan daripada album Majlis
        Konvokesyen Pensijilan Program Sepanjang Hayat FPQS USIM 2026 di
        Facebook.
      </p>
      <FacultyHighlights />
      {index !== null && (
        <PhotoViewer
          album={visibleAlbum}
          index={index}
          title="Galeri konvokesyen"
          onClose={() => setIndex(null)}
        />
      )}
    </section>
  );
}

export function ConvocationArchive() {
  const [theme, setTheme] = useState(loadTheme);
  const [selection, setSelection] = useState(() =>
    readRecording(location.hash),
  );
  const [play, setPlay] = useState(0);
  const player = useRef<HTMLDivElement>(null);
  const { recording, chapter } = selection;
  useEffect(() => saveTheme(theme), [theme]);
  useEffect(() => {
    const anchor = location.hash;
    if (anchor === '#galeri' || anchor === '#bab') {
      document.fonts.ready.then(() => {
        if (location.hash === anchor && !window.scrollY)
          document
            .getElementById(anchor.slice(1))
            ?.scrollIntoView({ behavior: 'instant' });
      });
    }
    function update() {
      if (['#bab', '#galeri', '#kandungan-utama'].includes(location.hash))
        return;
      setSelection(readRecording(location.hash));
      setPlay(0);
    }
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  function select(key: string) {
    const hash = '#' + key;
    history.replaceState(null, '', hash);
    setSelection(readRecording(hash));
    setPlay((n) => n + 1);
    if (window.matchMedia('(max-width: 900px)').matches) {
      player.current?.focus({ preventScroll: true });
      player.current?.scrollIntoView({ block: 'start' });
    }
  }
  return (
    <>
      <a className="skip" href="#kandungan-utama">
        Langkau ke kandungan
      </a>
      <header>
        <div className="wrap mast">
          <Brand href={sitePath()} />
          <div className="tools">
            <button
              className="icon-btn"
              aria-label={
                theme === 'dark' ? 'Tukar ke mod cerah' : 'Tukar ke mod gelap'
              }
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <ReadingControl />
            <a className="doc" href={sitePath('#konvokesyen')}>
              <ArrowLeft size={17} /> Kembali
              <span className="return-title">ke program</span>
            </a>
          </div>
        </div>
      </header>
      <OfflineBanner />
      <main className="archive" id="kandungan-utama" tabIndex={-1}>
        <div className="tint archive-intro">
          <div className="wrap">
            <span className="film-date">Arkib SPeQS</span>
            <h1>Konvokesyen SPeQS</h1>
            <p className="lead">
              {recording.key === 'montaj' ? (
                'Montaj konvokesyen 2025 · FPQS USIM'
              ) : (
                <>
                  {date}
                  <span className="date-gap"> · </span>
                  <span>Dewan Kuliah Utama, FPQS USIM</span>
                </>
              )}
            </p>
            <div className="theatre">
              <div ref={player} tabIndex={-1} className="screen-holder">
                <Player
                  key={recording.key + '-' + (chapter?.at ?? 0) + '-' + play}
                  recording={recording}
                  at={chapter?.at}
                  poster={chapter?.still ?? recording.poster}
                  start={play > 0}
                />
              </div>
              <div className="playlist">
                <h2>Pilih rakaman</h2>
                {recordings.map((item) => (
                  <button
                    key={item.key}
                    aria-pressed={recording === item}
                    onClick={() => select(item.key)}
                  >
                    {recording === item && !chapter ? (
                      <span className="active-recording" aria-hidden="true">
                        <Play size={20} fill="currentColor" />
                      </span>
                    ) : (
                      <img
                        src={still(item.poster, true)}
                        width="320"
                        height="180"
                        alt=""
                      />
                    )}
                    <span>
                      {item.label}
                      <small>
                        {item.duration} ·{' '}
                        {item.key === 'montaj'
                          ? 'FPQS USIM'
                          : item.youtube
                            ? 'USIMTV'
                            : 'Dua sidang'}
                      </small>
                    </span>
                    {recording === item ? (
                      <span className="sr-only">Rakaman dipilih</span>
                    ) : (
                      <Play size={16} />
                    )}
                  </button>
                ))}
                <a href="#galeri" className="doc">
                  Lihat galeri <ArrowRight size={17} />
                </a>
              </div>
            </div>
            {recording.chapters.length > 0 && (
              <section id="bab" className="chapters">
                <h2>Bab rakaman · {recording.label.toLowerCase()}</h2>
                <div>
                  {recording.chapters.map((c) => (
                    <a
                      href={watchUrl(recording.youtube!, c.at)}
                      key={c.at}
                      aria-current={c === chapter ? 'location' : undefined}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img src={still(c.still, true)} alt="" loading="lazy" />
                      <span>
                        <strong>{c.title}</strong>
                        <small>{c.description}</small>
                      </span>
                      <time dateTime={'PT' + c.at + 'S'}>
                        {formatTime(c.at)} <ExternalLink size={13} />
                      </time>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
        <div id="galeri">
          <Gallery />
        </div>
        <section className="archive-note tint">
          <div className="wrap">
            <div>
              <h2>Sijil penyertaan SPeQS</h2>
              <p>
                Sijil ini boleh menyokong permohonan seperti tauliah mengajar
                agama. Sijil penyertaan ini bukan kelayakan akademik untuk
                kemasukan ke diploma atau ijazah.
              </p>
              <a className="doc" href={sitePath('#testimoni')}>
                Baca pengalaman peserta <ArrowRight size={17} />
              </a>
            </div>
            <a className="btn" href={sitePath('#pakej-topik')}>
              Teroka pakej <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </main>
      <Footer home={sitePath()} />
    </>
  );
}
