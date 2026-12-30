import { useEffect, useState } from 'react';
import {
  List,
  Columns2,
  Search,
  Plus,
  Check,
  ChevronDown,
  ExternalLink,
  X,
  CalendarDays,
} from 'lucide-react';
import {
  PACKAGES,
  PROGRAM_INFO,
  type PackageId,
  type ScheduleDay,
} from '../data/speqsData';
import {
  filterPackagesByQueryAndDay,
  sanitizeSearchQuery,
  subjectMatchesQuery,
} from '../utils/enrollment';
import { MAX_SEARCH_LENGTH } from '../utils/storage';

import { PackageFinder } from './PackageFinder';
import { Compare, Timetable } from './StudyTools';
import type { StudyPlan } from '../utils/planner';
const views = [
  { id: 'pakej-topik', label: 'Senarai', Icon: List },
  { id: 'banding', label: 'Bandingkan', Icon: Columns2 },
  { id: 'jadual', label: 'Jadual', Icon: CalendarDays },
];
function currentView() {
  if (PACKAGES.some((p) => location.hash === '#kelas-' + p.id)) return 'jadual';
  return views.find((v) => location.hash === '#' + v.id)?.id;
}
export function CurriculumSection({
  plan,
  onToggleMode,
  onApply,
  onTogglePackage: toggle,
}: {
  plan: StudyPlan;
  onToggleMode: (id: PackageId) => void;
  onApply: (plan: StudyPlan) => void;
  onTogglePackage: (id: PackageId) => void;
}) {
  const ids = plan.packageIds;
  const [view, setView] = useState(() => currentView() ?? 'pakej-topik');
  const [day, setDay] = useState<'semua' | ScheduleDay>('semua');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<PackageId[]>([]);
  const [destination, setDestination] = useState<{ id: string } | null>(null);
  useEffect(() => {
    function navigate() {
      const next = currentView();
      if (next) setView(next);
      const course = PACKAGES.find((p) =>
        p.subjects.some((s) => location.hash === '#subjek-' + s.id),
      );
      setDestination(course ? { id: location.hash.slice(1) } : null);
      if (!course) return;
      setView('pakej-topik');
      setDay('semua');
      setQuery('');
      setOpen([course.id]);
    }
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    if (!destination) return;
    const heading = document.getElementById(destination.id);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }, [destination]);
  const results = filterPackagesByQueryAndDay(PACKAGES, day, query);
  function search(next: string) {
    setQuery(next);
    setOpen(
      next.trim()
        ? filterPackagesByQueryAndDay(PACKAGES, 'semua', next).map((p) => p.id)
        : [],
    );
  }
  return (
    <section id="pakej-topik" className="block-section">
      <div className="wrap">
        <div className="row heading">
          <h2>Pakej pengajian</h2>
          <a
            className="doc"
            href={PROGRAM_INFO.officialLinks.syllabusDoc}
            target="_blank"
            rel="noreferrer"
          >
            Silibus penuh <ExternalLink size={16} />
          </a>
        </div>
        <p className="lead">
          Pilih mengikut minat dan masa anda. Jika sudah ada asas, anda boleh
          terus menyertai pakej lain tanpa mengambil Pakej A.
        </p>
        <div className="study-nav">
          <span className="planner-target" id="banding" />
          <span className="planner-target" id="jadual" />
          <div role="group" aria-label="Paparan pakej">
            {views.map(({ id, Icon, label }) => (
              <a
                key={id}
                aria-current={view === id ? 'page' : undefined}
                href={'#' + id}
                onClick={() => setView(id)}
              >
                <Icon size={18} />
                {label}
              </a>
            ))}
          </div>
          <PackageFinder
            plan={plan}
            onApply={(next) => {
              onApply(next);
              setView('jadual');
            }}
          />
        </div>
        {view === 'banding' ? (
          <Compare plan={plan} onTogglePackage={toggle} />
        ) : view === 'jadual' ? (
          <Timetable
            plan={plan}
            onTogglePackage={toggle}
            onToggleMode={onToggleMode}
          />
        ) : (
          <>
            <div className="row filters">
              <div className="switches" role="group" aria-label="Hari kuliah">
                {(['semua', 'Sabtu', 'Ahad'] as const).map((d) => (
                  <button
                    key={d}
                    aria-pressed={day === d}
                    onClick={() => setDay(d)}
                  >
                    {d === 'semua' ? 'Semua' : d}
                  </button>
                ))}
              </div>
              <div className="search">
                <Search size={19} />
                <input
                  id="cari"
                  aria-label="Cari pakej, subjek atau topik"
                  placeholder="Cari subjek atau topik"
                  maxLength={MAX_SEARCH_LENGTH}
                  value={query}
                  onChange={(e) => search(sanitizeSearchQuery(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') search('');
                  }}
                />
                {query && (
                  <button
                    className="icon-btn"
                    aria-label="Padam carian"
                    onClick={() => {
                      search('');
                      document.getElementById('cari')?.focus();
                    }}
                  >
                    <X />
                  </button>
                )}
              </div>
            </div>
            <p className="sr-only" role="status">
              {results.length} pakej ditemui
            </p>
            {!results.length && (
              <div className="empty">
                Tiada pakej yang sepadan.{' '}
                <button
                  className="link"
                  onClick={() => {
                    setDay('semua');
                    search('');
                    document.getElementById('cari')?.focus();
                  }}
                >
                  Set semula carian
                </button>
              </div>
            )}
            {results.map((p) => {
              const expanded = open.includes(p.id),
                chosen = ids.includes(p.id);
              return (
                <article
                  key={p.id}
                  className={'course' + (chosen ? ' selected' : '')}
                >
                  <div className="course-head">
                    <h3>
                      <button
                        aria-expanded={expanded}
                        aria-controls={'topik-' + p.id}
                        onClick={() =>
                          setOpen(
                            expanded
                              ? open.filter((id) => id !== p.id)
                              : [...open, p.id],
                          )
                        }
                      >
                        <span>{p.label}</span>
                        <span className="day">
                          <CalendarDays size={17} />
                          {p.day}
                        </span>
                        <span className="desc">{p.summary}</span>
                        <span className="more">
                          {p.subjects.length} subjek <ChevronDown size={17} />
                        </span>
                      </button>
                    </h3>
                    <button
                      className="choose"
                      aria-label={(chosen ? 'Dipilih, ' : 'Pilih ') + p.label}
                      aria-pressed={chosen}
                      onClick={() => toggle(p.id)}
                    >
                      {chosen ? <Check size={17} /> : <Plus size={17} />}
                      {chosen ? 'Dipilih' : 'Pilih'}
                    </button>
                  </div>
                  <div
                    className="subjects"
                    id={'topik-' + p.id}
                    hidden={!expanded}
                  >
                    {p.subjects.map((sub) => (
                      <div key={sub.id}>
                        <h4
                          aria-current={
                            destination?.id === 'subjek-' + sub.id
                              ? 'location'
                              : undefined
                          }
                          data-package={p.label + ' · ' + p.day}
                          id={'subjek-' + sub.id}
                          tabIndex={-1}
                        >
                          {sub.title}
                        </h4>
                        <ul>
                          {sub.topics.map((t) => (
                            <li key={t}>
                              {subjectMatchesQuery(t, [], query) ? (
                                <mark>{t}</mark>
                              ) : (
                                t
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </>
        )}
      </div>
    </section>
  );
}
