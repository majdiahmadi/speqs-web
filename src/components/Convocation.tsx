import { MediaImage } from './MediaImage';
import { PROGRAM_INFO } from '../data/speqsData';
import { sitePath } from '../utils/sitePath';
import { ReadingControl, useLowData } from './ReadingControl';
import { PhotoViewer } from './PhotoViewer';
import { useOffline } from './OfflineBanner';
import { MobileRail } from './MobileRail';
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

function gallerySizes(id: string, lead: boolean) {
  const full = still(id);
  const small = still(id, true);
  return lead && small !== full
    ? {
        srcSet: small + ' 600w, ' + full + ' 1600w',
        sizes: '(max-width: 760px) 94vw, 55vw',
      }
    : {};
}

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
  const limited = useLowData();
  const [playing, setPlaying] = useState(start);
  const disconnected = useOffline();
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { youtube, label, duration } = recording;
  const title =
    label + ' · Konvokesyen SPeQS' + (at ? ' · ' + formatTime(at) : '');
  const [offline, setOffline] = useState(
    start && !!youtube && !navigator.onLine,
  );
  useEffect(() => {
    if (playing && !failed && !offline)
      video.current?.focus({ preventScroll: true });
    if (failed || offline) trigger.current?.focus({ preventScroll: true });
  }, [playing, failed, offline]);
  const url = watchUrl(youtube ?? '', at);
  if (youtube && recording.chapters.length)
    return (
      <div className="cinema">
        <div className="screen">
          <a target="_blank" rel="noreferrer" href={url}>
            <span className="sr-only">Tonton di YouTube </span>
            {!limited && (
              <MediaImage
                src={still(poster)}
                alt=""
                width="1280"
                height="720"
              />
            )}
            <span className="play-mark">
              <Play size={24} fill="currentColor" />
            </span>
            <span className="film-label">
              {label}
              <small>{at ? formatTime(at) : duration}</small>
            </span>
          </a>
        </div>
        {disconnected && (
          <p className="warning" role="status">
            Sambung semula ke internet untuk menonton rakaman di YouTube.
          </p>
        )}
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
            {!limited && (
              <MediaImage
                loading={home ? 'lazy' : 'eager'}
                src={still(poster)}
                alt=""
                width="1280"
                height="720"
              />
            )}
            <span className="play-mark">
              <Play size={24} fill="currentColor" />
            </span>
            <span className="film-label">
              {label}
              {youtube && ' di YouTube'}
              {limited && !youtube && ' · 16 MB'}
              <small>{at ? 'Dari ' + formatTime(at) : duration}</small>
            </span>
          </button>
        ) : youtube ? (
          <iframe
            referrerPolicy="strict-origin"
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
            ref={video}
            controls
            autoPlay
            playsInline
            aria-label={title}
            poster={limited ? undefined : still(poster)}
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
      {!youtube && playing && !failed && (
        <div
          className="reel-seek"
          role="group"
          aria-label="Pilih detik dalam sorotan dua sidang"
        >
          {(
            [
              [4.25, 'Perarakan'],
              [24.8, 'Penyampaian sijil'],
              [37, 'Di pentas'],
              [49.3, 'Doa'],
            ] as const
          ).map(([at, label]) => (
            <button
              key={at}
              onClick={() => {
                const player = video.current;
                if (!player) return;
                player.currentTime = at;
                player.play().catch(() => player.focus());
              }}
            >
              <span>{formatTime(Math.floor(at))}</span>
              {label}
            </button>
          ))}
        </div>
      )}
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
      {disconnected && !offline && !failed && !playing && (
        <p className="warning" role="status">
          Sambung semula ke internet untuk memuatkan video.
        </p>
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

const storyText: Record<PhotoTheme, string> = {
  generasi:
    'Selama 16 minggu, peserta mengikuti kuliah dari rumah masing-masing. Di dewan USIM, peserta pelbagai usia duduk sebaris untuk menerima sijil. Anda juga boleh mula belajar pada bila-bila usia.',
  keluarga:
    'Antara kerja dan menjaga keluarga, hujung minggu pun boleh jadi sibuk. Rakaman memberi ruang untuk menyambung pelajaran apabila ada masa.',
  rohani:
    'Pertemuan bermula di kelas dalam talian. Pada hari konvokesyen, peserta berhimpun di Nilai untuk mendengar tilawah dan mengaminkan doa bersama.',
  pentas:
    'Selepas 16 minggu pengajian, peserta diraikan dalam dua sidang. Saksikan detik penyampaian sijil SPeQS pada sebelah pagi dan petang.',
};

function CeremonyHighlights() {
  return (
    <div className="ceremony-highlights">
      <strong>Penyampaian sijil di YouTube</strong>
      {recordings
        .filter((r) => r.youtube && r.chapters.length)
        .map((r) => {
          const certificate = r.chapters.find((c) =>
            c.title.startsWith('Sijil SPeQS'),
          );
          if (!certificate || !r.youtube) return null;
          return (
            <a
              key={r.key}
              href={watchUrl(r.youtube, certificate.at)}
              target="_blank"
              rel="noreferrer"
            >
              <Play size={15} fill="currentColor" aria-hidden="true" />
              {r.label}
              <time dateTime={'PT' + certificate.at + 'S'}>
                {formatTime(certificate.at)}
              </time>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          );
        })}
    </div>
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
  const limited = useLowData();
  const [activeId, setActiveId] = useState<PhotoTheme>(
    CEREMONY_STORY_CHAPTERS[0].id,
  );
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const activeChapter =
    CEREMONY_STORY_CHAPTERS.find((chapter) => chapter.id === activeId) ??
    CEREMONY_STORY_CHAPTERS[0];
  const chapterPhotos = getConvocationPhotos(activeChapter.photoIds);

  function openPhoto(id: string) {
    setViewerIndex(storyIndexById.get(id) ?? 0);
  }

  return (
    <div className="wrap ceremony-story">
      <div className="story-intro">
        <h3>Satu pentas, pelbagai generasi</h3>
        <p aria-live="polite" aria-atomic="true">
          {CEREMONY_STORY_CHAPTERS.map(({ id }) => (
            <span key={id} aria-hidden={id !== activeId}>
              {storyText[id]}
            </span>
          ))}
        </p>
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
              {PHOTO_THEME_LABELS[chapter.id]}
            </button>
          ))}
        </div>

        <div className="story-archive-link">
          <a className="doc" href={sitePath('konvokesyen/#galeri')}>
            Lihat {ARCHIVE_ONLY_PHOTOS.length} lagi foto di arkib{' '}
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
      {limited ? (
        <button
          className="doc"
          aria-haspopup="dialog"
          onClick={() => openPhoto(chapterPhotos[0].id)}
        >
          <Maximize2 size={18} /> Lihat foto · {PHOTO_THEME_LABELS[activeId]}
        </button>
      ) : (
        <MobileRail
          className="story-stage"
          key={activeChapter.id}
          label="Foto majlis"
        >
          {chapterPhotos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              aria-haspopup="dialog"
              aria-label={'Besarkan foto · ' + photo.caption}
              onClick={() => openPhoto(photo.id)}
            >
              <MediaImage
                src={still(photo.id, i !== 0)}
                {...gallerySizes(photo.id, i === 0)}
                alt={photo.caption}
                loading="lazy"
                decoding="async"
                width={i === 0 ? 1600 : 600}
                height={i === 0 ? 1067 : 400}
              />
              <Maximize2 size={16} aria-hidden="true" />
            </button>
          ))}
        </MobileRail>
      )}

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
            Tonton sorotan satu minit daripada sidang pagi dan petang di FPQS,
            USIM pada {date}.
          </p>
          <CeremonyHighlights />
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
  const limited = useLowData();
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
      {limited ? (
        <button
          className="doc gallery-open"
          aria-haspopup="dialog"
          onClick={() => setIndex(0)}
        >
          <Maximize2 size={18} /> Lihat {visiblePhotos.length} foto satu demi
          satu
        </button>
      ) : (
        <MobileRail className="frames" label="Foto arkib" key={activeTheme}>
          {visiblePhotos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              className={i === 0 ? 'is-lead' : undefined}
              onClick={() => setIndex(i)}
              aria-label={'Besarkan foto · ' + photo.caption}
            >
              <MediaImage
                loading="lazy"
                decoding="async"
                alt={photo.caption}
                src={still(photo.id, i !== 0)}
                {...gallerySizes(photo.id, i === 0)}
                width={photo.originalJpeg ? 2048 : i === 0 ? 1600 : 600}
                height={photo.originalJpeg ? 1365 : i === 0 ? 1067 : 400}
              />
              <Maximize2 size={18} aria-hidden="true" />
            </button>
          ))}
        </MobileRail>
      )}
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
  const limited = useLowData();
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
                  start={!limited && play > 0 && !recording.youtube}
                />
              </div>
              <div className="playlist">
                <h2>Pilih rakaman</h2>
                <MobileRail
                  label="Rakaman"
                  initial={recordings.indexOf(recording)}
                >
                  {recordings.map((item) => (
                    <button
                      key={item.key}
                      aria-pressed={recording === item}
                      onClick={() => select(item.key)}
                    >
                      {limited || (recording === item && !chapter) ? (
                        <span className="active-recording" aria-hidden="true">
                          <Play size={20} fill="currentColor" />
                        </span>
                      ) : (
                        <MediaImage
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
                </MobileRail>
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
                      {!limited && (
                        <MediaImage
                          src={still(c.still, true)}
                          alt=""
                          loading="lazy"
                        />
                      )}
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
