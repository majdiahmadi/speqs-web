import { present, dismiss, panelEvents } from '../utils/motion';
import { MediaImage } from './MediaImage';
import { useLowData } from './ReadingControl';
import { SheetGrip } from './MobileSheet';
import { MobileRail } from './MobileRail';
import { archiveId, profileHistory } from '../utils/timetable';
import { findLecturers } from '../utils/lecturers';
import { sanitizeSearchQuery } from '../utils/enrollment';
import { MAX_SEARCH_LENGTH } from '../utils/storage';
import { sitePath } from '../utils/sitePath';
import { useRef, useState } from 'react';
import {
  GraduationCap,
  ChevronDown,
  Search,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  FACULTY_DIRECTORY,
  LECTURERS,
  PACKAGES,
  type Lecturer,
} from '../data/speqsData';

function Portrait({ person }: { person: Lecturer }) {
  const limited = useLowData();
  if (!person.portrait) return null;
  if (limited)
    return (
      <span className="portrait portrait-lite" aria-hidden="true">
        <GraduationCap />
      </span>
    );
  const { x, y, width } = person.portrait;
  return (
    <span className="portrait" aria-hidden="true">
      <MediaImage
        src={sitePath('images/pensyarah.webp')}
        width="1600"
        height="687"
        loading="lazy"
        decoding="async"
        alt=""
        style={{
          width: (1600 / width) * 100 + '%',
          transform:
            'translate(' + (-x / 1600) * 100 + '%,' + (-y / 687) * 100 + '%)',
        }}
      />
    </span>
  );
}

const featured = LECTURERS.slice(0, 5);
const additional = LECTURERS.slice(featured.length);

export function LecturersSection() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const results = searching ? findLecturers(query) : LECTURERS;
  const entries = searching ? results : additional;
  const current = results[index] ?? LECTURERS[0];
  function clearSearch() {
    setQuery('');
    search.current?.focus();
  }
  const past = profileHistory(current.id);
  const archiveHref = '#' + archiveId + '/' + current.id;
  function followLink(href: string) {
    dialog.current?.close();
    if (location.hash === href)
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search,
      );
  }
  function show(next: number) {
    setIndex((next + results.length) % results.length);
    if (!dialog.current?.open) present(dialog.current);
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <section id="tenaga-pengajar" className="block-section tint">
      <div className="wrap teachers">
        <div className="faculty-heading">
          <div>
            <h2>Tenaga pengajar</h2>
            <p className="lead">
              Kenali {LECTURERS.length} tenaga pengajar SPeQS dari Fakulti
              Pengajian Quran dan Sunnah, USIM.
            </p>
          </div>
          <div className="faculty-search">
            <Search size={19} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              aria-label="Cari pengajar mengikut nama atau subjek"
              placeholder="Cari nama atau subjek"
              maxLength={MAX_SEARCH_LENGTH}
              value={query}
              onChange={(e) => setQuery(sanitizeSearchQuery(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === 'Escape') clearSearch();
              }}
            />
            {query && (
              <button
                type="button"
                className="icon-btn"
                onClick={clearSearch}
                aria-label="Kosongkan carian pengajar"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
        {!searching && (
          <MobileRail list className="faculty-list" label="Pengajar pilihan">
            {featured.map((person, i) => (
              <li key={person.id}>
                <button onClick={() => show(i)} aria-haspopup="dialog">
                  <Portrait person={person} />
                  <span className="bio">
                    <strong>{person.name}</strong>
                    <small>{person.expertise}</small>
                    <span className="profile-link">
                      Lihat profil <ArrowUpRight size={16} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </MobileRail>
        )}
        <p className="faculty-status" role="status">
          {searching &&
            (results.length
              ? results.length + ' pengajar sepadan'
              : 'Tiada padanan. Cuba nama lain atau subjek seperti tajwid.')}
        </p>
        {!searching && (
          <button
            type="button"
            className="btn faculty-toggle"
            aria-controls="faculty-directory"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded
              ? 'Ringkaskan senarai'
              : 'Lihat ' + additional.length + ' pengajar lagi'}
            <ChevronDown size={19} aria-hidden="true" />
          </button>
        )}
        <ul
          id="faculty-directory"
          className="faculty-directory"
          hidden={!searching && !expanded}
        >
          {entries.map((person, i) => (
            <li key={person.id}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => show(searching ? i : i + featured.length)}
              >
                <span>
                  <strong>{person.name}</strong>
                  <small>{person.expertise}</small>
                </span>
                <ArrowUpRight size={19} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <p className="photo-source">
          Foto daripada{' '}
          <a
            href="https://sites.google.com/view/speqs/"
            target="_blank"
            rel="noreferrer"
          >
            laman SPeQS
          </a>{' '}
          ·{' '}
          <a href={FACULTY_DIRECTORY} target="_blank" rel="noreferrer">
            Direktori FPQS
          </a>
        </p>
      </div>
      <dialog
        {...panelEvents}
        className="staff-dialog mobile-sheet"
        ref={dialog}
        aria-labelledby="staff-name"
        onClick={(e) => {
          if (e.target === dialog.current) dismiss(dialog.current);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') show(index - 1);
          if (e.key === 'ArrowRight') show(index + 1);
        }}
      >
        <div>
          <SheetGrip />
          <div className="profile-bar row">
            <button
              className="icon-btn dismiss"
              aria-label="Tutup profil"
              onClick={() => dismiss(dialog.current)}
            >
              <X />
            </button>
            {results.length > 1 && (
              <div className="controls">
                <button
                  className="icon-btn"
                  aria-label="Pensyarah sebelumnya"
                  onClick={() => show(index - 1)}
                >
                  <ArrowLeft />
                </button>
                {index + 1} / {results.length}
                <button
                  className="icon-btn"
                  aria-label="Pensyarah seterusnya"
                  onClick={() => show(index + 1)}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
          <div className="profile-main" key={current.id}>
            <div
              className={current.portrait ? 'person' : 'person text-profile'}
            >
              <Portrait person={current} />
              <div aria-live="polite">
                <h2 id="staff-name">{current.name}</h2>
                <p>{current.expertise}</p>
              </div>
            </div>
            <div className="profile-body">
              {current.qualifications && (
                <>
                  <h3>Kelayakan akademik</h3>
                  <ul>
                    {current.qualifications.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </>
              )}
              {past.count > 0 && (
                <div className="past-profile">
                  <h3>Dalam jadual 2026</h3>
                  <small>
                    Jadual menyenaraikan nama {past.name}. Tugasan bagi
                    pengambilan baharu belum disahkan.
                  </small>
                  {current.qualifications && (
                    <ul>
                      {past.subjects.map((title) => (
                        <li key={title}>{title}</li>
                      ))}
                    </ul>
                  )}
                  <a
                    className="doc"
                    href={archiveHref}
                    onClick={() => followLink(archiveHref)}
                  >
                    Lihat {past.count} sesi pada 2026 <ArrowRight size={17} />
                  </a>
                </div>
              )}
              <h3>Subjek berkaitan</h3>
              <small>
                Sahkan pensyarah bagi setiap kelas dengan urus setia.
              </small>
              {current.subjects.map((id) => {
                const course = PACKAGES.find((p) =>
                  p.subjects.some((s) => s.id === id),
                )!;
                const subject = course.subjects.find((s) => s.id === id)!;
                const href = '#subjek-' + id;
                return (
                  <a
                    className="subject-link"
                    key={id}
                    href={href}
                    onClick={() => followLink(href)}
                  >
                    <span>
                      <small>
                        {course.label} · {course.day}
                      </small>
                      {subject.title}
                    </span>
                    <ArrowRight size={18} />
                  </a>
                );
              })}
              <a
                className="doc"
                href={FACULTY_DIRECTORY}
                target="_blank"
                rel="noreferrer"
              >
                Direktori rasmi FPQS <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
