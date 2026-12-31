import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Printer,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TriangleAlert,
} from 'lucide-react';
import { PACKAGES, type PackageId } from '../data/speqsData';
import { sanitizeSearchQuery } from '../utils/enrollment';
import {
  findSessions,
  groupSessions,
  historicalClashes,
  hours,
  profileHistory,
  weeks,
  type Session,
} from '../utils/timetable';
import { MAX_SEARCH_LENGTH } from '../utils/storage';
import { Sheet, useSheetLayout } from './MobileSheet';
import '../timetable.css';

const allIds = PACKAGES.map((p) => p.id);
const fullDate = new Intl.DateTimeFormat('ms-MY', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function Lesson({ lesson }: { lesson: Session }) {
  return (
    <div className="past-lesson">
      <time dateTime={lesson.slot === 0 ? '09:00' : '10:00'}>
        {hours[lesson.slot]}
      </time>
      <strong>{lesson.subject}</strong>
      {lesson.topic.split(/ (?=Topik \d+:)/).map((line, index) => (
        <p key={index}>{line}</p>
      ))}
      <span>{lesson.lecturer}</span>
    </div>
  );
}

function WeekPicker({
  week,
  onChange,
}: {
  week: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="past-week">
      <button
        className="icon-btn"
        disabled={week <= 1}
        onClick={() => onChange(week - 1)}
        aria-label="Minggu sebelumnya"
      >
        <ChevronLeft />
      </button>
      <select
        value={week}
        aria-label="Minggu pengajian"
        onChange={(e) => onChange(Number(e.target.value))}
      >
        <option value={0}>Semua minggu</option>
        {weeks.map((n) => (
          <option key={n} value={n}>
            Minggu {n} / {weeks.length}
          </option>
        ))}
      </select>
      <button
        className="icon-btn"
        disabled={week === weeks.length}
        onClick={() => onChange(week + 1)}
        aria-label="Minggu seterusnya"
      >
        <ChevronRight />
      </button>
    </div>
  );
}

export function TimetableArchive({
  profileId,
  selected,
}: {
  profileId?: string;
  selected: PackageId[];
}) {
  const [query, setQuery] = useState(() =>
    profileId ? profileHistory(profileId).name : '',
  );
  const [week, setWeek] = useState(profileId ? 0 : 1);
  const [explicitWeek, setExplicitWeek] = useState(false);
  const [pkg, setPkg] = useState('');
  const [day, setDay] = useState('');
  const mine = pkg === 'mine' && selected.length > 0;
  const ids = mine
    ? selected
    : allIds.filter((id) => !pkg || pkg === 'mine' || id === pkg);
  const results = findSessions(query, week, ids, day);
  const dates = groupSessions(results);
  const conflicts = historicalClashes(selected);
  function reset() {
    setQuery('');
    setWeek(1);
    setExplicitWeek(false);
    setDay('');
    setPkg('');
  }
  const { showSheet, setOpen } = useSheetLayout();
  const filters = (
    <div className="past-filters">
      <label>
        Carian
        <span className="search">
          <Search size={18} />
          <input
            type="search"
            value={query}
            maxLength={MAX_SEARCH_LENGTH}
            placeholder="Topik atau pensyarah"
            aria-label="Carian subjek, topik atau pensyarah"
            onChange={(e) => {
              const value = sanitizeSearchQuery(e.target.value);
              if (!explicitWeek && !query.trim() && value.trim()) setWeek(0);
              setQuery(value);
            }}
          />
        </span>
      </label>
      <label>
        Pakej
        <select
          value={pkg === 'mine' && !mine ? '' : pkg}
          onChange={(e) => setPkg(e.target.value)}
        >
          <option value="">Semua pakej</option>
          {selected.length > 0 && <option value="mine">Pilihan saya</option>}
          {PACKAGES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Hari
        <select value={day} onChange={(e) => setDay(e.target.value)}>
          <option value="">Semua hari</option>
          <option>Sabtu</option>
          <option>Ahad</option>
        </select>
      </label>
      <button className="doc" onClick={reset}>
        <RotateCcw size={16} />
        Set semula
      </button>
    </div>
  );
  return (
    <div
      id="jadual-2026"
      className="past-schedule"
      tabIndex={-1}
      aria-labelledby="past-title"
      role="region"
    >
      <div className="past-top">
        <a href="#jadual" className="doc">
          <ArrowLeft size={17} />
          Kembali ke perancang
        </a>
        <button className="doc" onClick={() => window.print()}>
          <Printer size={17} />
          Cetak
        </button>
      </div>
      <div className="past-heading">
        <div>
          <h3 id="past-title" tabIndex={-1}>
            Arkib jadual 2026
          </h3>
          <p>29 Ogos hingga 13 Disember 2026 · 16 minggu</p>
        </div>
        <p>
          Jadual ini untuk rujukan pengambilan lalu. Sahkan waktu kelas dan
          pensyarah bagi pengambilan baharu dengan urus setia.
        </p>
      </div>
      {showSheet ? (
        <Sheet
          onOpenChange={setOpen}
          title="Tapis jadual"
          className="doc filter-trigger"
          trigger={
            <>
              <SlidersHorizontal size={18} />
              Tapis jadual{query || pkg || day ? ' · Aktif' : ''}
            </>
          }
        >
          {filters}
          <button type="button" className="btn" data-done>
            Lihat hasil ({results.length} sesi)
          </button>
        </Sheet>
      ) : (
        filters
      )}
      {selected.length > 1 && (
        <div className="past-overlap">
          <strong>Pertindihan pilihan anda dalam jadual 2026</strong>
          {(['Sabtu', 'Ahad'] as const).map((d) => {
            const groups = conflicts.filter((items) => items[0].day === d);
            if (!groups.length) return null;
            const names = groups[0].map((s) => s.pkg).join(', ');
            return (
              <p key={d}>
                <TriangleAlert size={18} />
                Pakej {names} berkongsi {groups.length} slot pada hari {d}, dari
                9.00 hingga 11.00 pagi.
              </p>
            );
          })}
          {!conflicts.length && (
            <p>
              Tiada pertindihan waktu bagi pakej {selected.join(', ')} dalam
              jadual 2026.
            </p>
          )}
        </div>
      )}
      <div className="past-nav">
        <WeekPicker
          week={week}
          onChange={(n) => {
            setExplicitWeek(true);
            setWeek(n);
          }}
        />
        <span role="status">
          {results.length} sesi · {dates.length} hari
        </span>
      </div>
      {dates.length === 0 && (
        <div className="empty">
          <h4>Tiada sesi dijumpai</h4>
          <p>Cuba nama lain atau semak penapis pakej, hari dan minggu.</p>
          <button className="doc" onClick={reset}>
            Set semula carian
          </button>
        </div>
      )}
      {dates.map(({ date, day, packages }) => (
        <section className="past-date" key={date}>
          <h4>
            <time dateTime={date}>
              {day}, {fullDate.format(new Date(date))}
            </time>
            <small>Minggu {packages[0][1][0].week}</small>
          </h4>
          {packages.map(([id, classes]) => (
            <div key={id} className="past-row">
              <h5>
                Pakej {id}
                <small>Halaman {classes[0].page}</small>
              </h5>
              {classes.map((lesson) => (
                <Lesson key={lesson.slot} lesson={lesson} />
              ))}
            </div>
          ))}
        </section>
      ))}
      <p className="past-source">
        Sumber: Jadual SPeQS Pakej A hingga F, kemas kini 2 September 2026.
        Halaman merujuk kepada jadual setiap pakej. Tajuk Pakej B menyebut
        September, tetapi tarikh kelas pertama yang tertera ialah 30 Ogos 2026.
      </p>
      <div className="past-bottom">
        <a href="#jadual" className="doc">
          <ArrowLeft size={17} />
          Kembali ke perancang
        </a>
        <button
          className="doc"
          onClick={() => {
            const top = document.getElementById('jadual-2026');
            top?.focus({ preventScroll: true });
            top?.scrollIntoView();
          }}
        >
          Ke atas <ArrowUp size={16} />
        </button>
      </div>
    </div>
  );
}
