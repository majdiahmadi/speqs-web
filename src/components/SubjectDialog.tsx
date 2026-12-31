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
import { subjectMatchesQuery } from '../utils/enrollment';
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTo(0, 0);
  }, [pkg.id, subjectIndex]);

  function move(step: number) {
    onNavigate((subjectIndex + step + total) % total);
  }

  return (
    <dialog
      ref={dialogRef}
      className="staff-dialog subject-dialog mobile-sheet"
      aria-labelledby="subject-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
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
            onClick={() => dialogRef.current?.close()}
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

        <div className="profile-body subject-dialog-body">
          <h3>Sinopsis kursus</h3>
          <p className="subject-dialog-synopsis">{subject.synopsis}</p>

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

          <p className="subject-dialog-note">
            Kelas dalam talian hujung minggu (16 minggu) · Nota PDF percuma ·
            Rakaman kuliah disediakan · Tanpa peperiksaan.
          </p>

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
