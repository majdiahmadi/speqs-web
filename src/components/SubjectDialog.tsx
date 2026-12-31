import { present, dismiss, panelEvents } from '../utils/motion';
import { learningGoal } from '../data/learning';
import { LECTURERS, ADMIN_CONTACTS } from '../data/speqsData';
import { archiveId, profileHistory } from '../utils/timetable';
import { MessageCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Plus,
  X,
} from 'lucide-react';
import {
  PROGRAM_INFO,
  type PackageId,
  type SpeqsPackage,
} from '../data/speqsData';
import { subjectEnquiry, subjectMatchesQuery } from '../utils/enrollment';
import { ShareLink } from './ShareLink';
import { SheetGrip } from './MobileSheet';

interface SubjectDialogProps {
  pkg: SpeqsPackage;
  subjectIndex: number;
  chosen: boolean;
  query?: string;
  onNavigate: (nextIndex: number) => void;
  onTogglePackage: (id: PackageId) => void;
  onClose: () => void;
}

export function SubjectDialog({
  pkg,
  subjectIndex,
  chosen,
  query = '',
  onNavigate,
  onTogglePackage,
  onClose,
}: SubjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const subject = pkg.subjects[subjectIndex];
  const total = pkg.subjects.length;
  const related = LECTURERS.filter((person) =>
    person.subjects.includes(subject.id),
  );
  const contact = ADMIN_CONTACTS[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) present(dialog);
    dialog.scrollTo(0, 0);
  }, [pkg.id, subjectIndex]);

  function move(step: number) {
    onNavigate((subjectIndex + step + total) % total);
  }

  return (
    <dialog
      {...panelEvents}
      ref={dialogRef}
      className="staff-dialog subject-dialog mobile-sheet"
      aria-labelledby="subject-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dismiss(dialogRef.current);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
    >
      <div>
        <SheetGrip />
        <div className="profile-bar row">
          <button
            type="button"
            className="icon-btn dismiss"
            aria-label="Tutup butiran subjek"
            onClick={() => dismiss(dialogRef.current)}
          >
            <X />
          </button>
          <div className="controls">
            <button
              type="button"
              className="icon-btn"
              aria-label="Subjek sebelumnya"
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <span>
              {subjectIndex + 1} / {total}
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Subjek seterusnya"
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>

        <div className="subject-dialog-head">
          <small className="subject-dialog-meta">
            {pkg.label} · {pkg.dayLabel}
          </small>
          <h2 id="subject-dialog-title" aria-live="polite">
            {subject.title}
          </h2>
          <button
            type="button"
            className="choose subject-dialog-pick"
            aria-pressed={chosen}
            onClick={() => onTogglePackage(pkg.id)}
          >
            {chosen ? <Check size={17} /> : <Plus size={17} />}
            {chosen ? pkg.label + ' dipilih' : 'Pilih ' + pkg.label}
          </button>
        </div>

        <div className="profile-body subject-dialog-body" key={subject.id}>
          <h3>Sinopsis kursus</h3>
          <p className="subject-dialog-synopsis">{subject.synopsis}</p>

          <div className="learning-goal">
            <h3>Fokus pembelajaran</h3>
            <p>{learningGoal(subject.id)}</p>
          </div>
          <h3>Kandungan kursus ({subject.topics.length} topik)</h3>
          <ol className="subject-dialog-topics">
            {subject.topics.map((topic) => (
              <li key={topic}>
                {query && subjectMatchesQuery(topic, [], query) ? (
                  <mark>{topic}</mark>
                ) : (
                  topic
                )}
              </li>
            ))}
          </ol>

          <details className="subject-staff" key={subject.id}>
            <summary>
              Pengajar bidang berkaitan ({related.length})
              <span aria-hidden="true">+</span>
            </summary>
            <small>
              Senarai ini berdasarkan bidang kepakaran. Tugasan bagi ambilan
              baharu belum disahkan.
            </small>
            {related.map((person) => {
              const past = profileHistory(person.id);
              return (
                <div key={person.id}>
                  <strong>{person.name}</strong>
                  <small>{person.expertise}</small>
                  {past.count > 0 && (
                    <a
                      className="doc"
                      href={'#' + archiveId + '/' + person.id}
                      aria-label={'Jadual 2026 untuk ' + person.name}
                      onClick={(event) => {
                        if (
                          event.ctrlKey ||
                          event.metaKey ||
                          event.shiftKey ||
                          event.altKey
                        )
                          return;
                        if (location.hash === event.currentTarget.hash)
                          history.replaceState(
                            history.state,
                            '',
                            location.pathname + location.search,
                          );
                        dialogRef.current?.close();
                      }}
                    >
                      Jadual 2026 · {past.count} sesi <ArrowRight size={15} />
                    </a>
                  )}
                </div>
              );
            })}
          </details>
          <p className="subject-dialog-note">
            Kelas dalam talian hujung minggu (16 minggu) · Nota PDF percuma ·
            Rakaman kuliah disediakan · Tanpa peperiksaan.
          </p>

          <a
            className="doc subject-contact"
            target="_blank"
            rel="noreferrer"
            href={
              contact.whatsappBaseUrl +
              '?text=' +
              encodeURIComponent(subjectEnquiry(pkg, subjectIndex))
            }
          >
            <MessageCircle size={18} /> Tanya tentang subjek ini di WhatsApp
          </a>
          <small>
            Draf mesej menyertakan nama subjek dan pakej. Anda boleh
            menyuntingnya sebelum menghantar kepada {contact.name}.
          </small>
          <ShareLink
            key={subject.id}
            fragment={'sinopsis-' + subject.id}
            title={subject.title + ' · ' + pkg.label}
            label="Kongsi subjek"
          />
          <a
            className="doc"
            href={PROGRAM_INFO.officialLinks.syllabusDoc}
            target="_blank"
            rel="noreferrer"
          >
            Lihat silibus rasmi <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </dialog>
  );
}
