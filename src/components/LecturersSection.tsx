import { useLowData } from './ReadingControl';
import { archiveId, profileHistory } from '../utils/timetable';
import { sitePath } from '../utils/sitePath';
import { useRef, useState } from 'react';
import {
  GraduationCap,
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
  if (useLowData())
    return (
      <span className="portrait portrait-lite" aria-hidden="true">
        <GraduationCap />
      </span>
    );
  const { x, y, width } = person.portrait;
  return (
    <span className="portrait" aria-hidden="true">
      <img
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

export function LecturersSection() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const current = LECTURERS[index];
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
    setIndex((next + LECTURERS.length) % LECTURERS.length);
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <section id="tenaga-pengajar" className="block-section tint">
      <div className="wrap teachers">
        <h2>Tenaga pengajar</h2>
        <p className="lead">
          Kenali pensyarah SPeQS dari Fakulti Pengajian Quran dan Sunnah, USIM.
        </p>
        <ul className="faculty-list">
          {LECTURERS.map((person, i) => (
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
        className="staff-dialog"
        ref={dialog}
        aria-labelledby="staff-name"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') show(index - 1);
          if (e.key === 'ArrowRight') show(index + 1);
        }}
      >
        <div>
          <div className="profile-bar row">
            <button
              className="icon-btn dismiss"
              aria-label="Tutup profil"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <div className="controls">
              <button
                className="icon-btn"
                aria-label="Pensyarah sebelumnya"
                onClick={() => show(index - 1)}
              >
                <ArrowLeft />
              </button>
              {index + 1} / {LECTURERS.length}
              <button
                className="icon-btn"
                aria-label="Pensyarah seterusnya"
                onClick={() => show(index + 1)}
              >
                <ArrowRight />
              </button>
            </div>
          </div>
          <div className="profile-main" key={current.id}>
            <div className="person">
              <Portrait person={current} />
              <div aria-live="polite">
                <h2 id="staff-name">{current.name}</h2>
                <p>{current.expertise}</p>
              </div>
            </div>
            <div className="profile-body">
              <h3>Kelayakan akademik</h3>
              <ul>
                {current.qualifications.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              {past.count > 0 && (
                <div className="past-profile">
                  <h3>Dalam jadual 2026</h3>
                  <small>
                    Jadual menyenaraikan nama {past.name}. Tugasan bagi
                    pengambilan baharu belum disahkan.
                  </small>
                  <ul>
                    {past.subjects.map((title) => (
                      <li key={title}>{title}</li>
                    ))}
                  </ul>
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
                Padanan mengikut bidang kepakaran. Sahkan pensyarah setiap kelas
                dengan urus setia.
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
