import { LearningGuide } from './LearningGuide';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motionAllowed, spring } from '../utils/motion';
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
  ArrowUpRight,
} from 'lucide-react';
import {
  LECTURERS,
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

import { archiveId } from '../utils/timetable';
import { TimetableArchive } from './TimetableArchive';
import { PackageFinder } from './PackageFinder';
import { Compare, Timetable } from './StudyTools';
import { ShareLink } from './ShareLink';
import { GuideFiles } from './GuideFiles';
import { SubjectDialog } from './SubjectDialog';
import { comparisonPair, type StudyPlan } from '../utils/planner';
const views = [
  { id: 'pakej-topik', label: 'Senarai', Icon: List },
  { id: 'banding', label: 'Bandingkan', Icon: Columns2 },
  { id: 'jadual', label: 'Jadual', Icon: CalendarDays },
];
function currentView() {
  if (!location.hash) return 'pakej-topik';
  if (comparisonPair(location.hash)) return 'banding';
  if (
    location.hash === '#' + archiveId ||
    location.hash.startsWith('#' + archiveId + '/')
  )
    return archiveId;
  if (PACKAGES.some((p) => location.hash === '#kelas-' + p.id)) return 'jadual';
  return views.find((v) => location.hash === '#' + v.id)?.id;
}
export function CurriculumSection({
  finder,
  plan,
  onToggleMode,
  onApply,
  onTogglePackage: toggle,
}: {
  finder: React.RefObject<HTMLDialogElement | null>;
  plan: StudyPlan;
  onToggleMode: (id: PackageId) => void;
  onApply: (plan: StudyPlan) => void;
  onTogglePackage: (id: PackageId) => void;
}) {
  const ids = plan.packageIds;
  const [view, setView] = useState(() => currentView() ?? 'pakej-topik');
  const tabs = useRef<HTMLDivElement>(null);
  const previousTab = useRef<HTMLAnchorElement | null>(null);
  useLayoutEffect(() => {
    const group = tabs.current;
    const selected = group?.querySelector<HTMLAnchorElement>('a[aria-current]');
    if (!group || !selected) return;
    const previous = previousTab.current;
    previousTab.current = selected;
    if (!previous || previous === selected || !motionAllowed()) return;
    const line = previous.querySelector<HTMLElement>('.tab-line');
    const moving = line
      ?.getAnimations()
      .find((animation) => animation.id === 'slide-tab');
    const start =
      moving && line
        ? line.getBoundingClientRect()
        : previous.getBoundingClientRect();
    moving?.cancel();
    const end = selected.getBoundingClientRect();
    if (!end.width) return;
    selected.querySelector('.tab-line')?.animate(
      [
        {
          transform:
            'translateX(' +
            (start.left - end.left) +
            'px) scaleX(' +
            start.width / end.width +
            ')',
        },
        { transform: 'none' },
      ],
      { id: 'slide-tab', duration: 300, easing: spring(300) },
    );
    const content = group.closest('.study-nav')?.nextElementSibling;
    if (content)
      content.animate(
        [
          {
            opacity: 0.65,
            transform:
              'translateX(' + (start.left < end.left ? 10 : -10) + 'px)',
          },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: spring(220) },
      );
  }, [view]);
  const [archive, setArchive] = useState<{
    visit: number;
    profileId?: string;
  }>({ visit: 0 });
  const [sharedPair, setSharedPair] = useState(() =>
    comparisonPair(location.hash),
  );
  const [day, setDay] = useState<'semua' | ScheduleDay>('semua');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<PackageId[]>([]);
  type SubjectPosition = { pkgId: PackageId; index: number };
  const [destination, setDestination] = useState<{
    id: string;
    subject?: SubjectPosition;
  } | null>(null);
  const [activeSubject, setActiveSubject] = useState<SubjectPosition | null>(
    null,
  );
  useEffect(() => {
    function navigate() {
      setActiveSubject(null);
      const next = currentView();
      if (next) setView(next);
      if (next === 'banding') {
        const pair = comparisonPair(location.hash);
        setSharedPair(pair);
        setDestination(pair ? { id: 'banding' } : null);
        return;
      }
      if (next === archiveId) {
        const profileId = LECTURERS.find(
          (person) =>
            person.timetableName &&
            location.hash === '#' + archiveId + '/' + person.id,
        )?.id;
        // Following the same profile again restores its filter after a manual search.
        setArchive((prev) => ({ visit: prev.visit + 1, profileId }));
        setDestination({ id: archiveId });
        return;
      }
      const hash = location.hash;
      const course = PACKAGES.find(
        (p) =>
          hash === '#pakej-' + p.id ||
          p.subjects.some(
            (s) => hash === '#subjek-' + s.id || hash === '#sinopsis-' + s.id,
          ),
      );
      if (!course) {
        setDestination(null);
        return;
      }
      const index = course.subjects.findIndex(
        (s) => hash === '#sinopsis-' + s.id,
      );
      setDestination({
        id: hash.slice(1).replace(/^sinopsis-/, 'subjek-'),
        subject: index < 0 ? undefined : { pkgId: course.id, index },
      });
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
    const button =
      heading?.querySelector<HTMLButtonElement>('button.subject-btn');
    (button ?? heading)?.focus({ preventScroll: true });
    heading?.scrollIntoView({
      block: 'start',
      behavior: 'instant',
    });
    if (destination.subject) setActiveSubject(destination.subject);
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
        <LearningGuide
          openSubject={(pkgId, index) => setActiveSubject({ pkgId, index })}
        />
        <div className="study-nav">
          <span className="planner-target" id="banding" />
          <span className="planner-target" id="jadual" />
          {view !== archiveId && (
            <span className="planner-target" id={archiveId} />
          )}
          <div ref={tabs} role="group" aria-label="Paparan pakej">
            {views.map(({ id, Icon, label }) => (
              <a
                key={id}
                aria-current={
                  (view === archiveId ? 'jadual' : view) === id
                    ? 'page'
                    : undefined
                }
                href={'#' + id}
                onClick={() => setView(id)}
              >
                <Icon size={18} />
                {label}
                <span className="tab-line" aria-hidden="true" />
              </a>
            ))}
          </div>
          <PackageFinder
            dialog={finder}
            plan={plan}
            onApply={(next, destination) => {
              onApply(next);
              if (destination === 'jadual') setView('jadual');
            }}
          />
        </div>
        {view === archiveId ? (
          <TimetableArchive
            key={archive.visit}
            profileId={archive.profileId}
            selected={ids}
          />
        ) : view === 'banding' ? (
          <Compare
            key={sharedPair?.join()}
            initialPair={sharedPair}
            plan={plan}
            onTogglePackage={toggle}
            onOpenSubject={(pkgId, index) => setActiveSubject({ pkgId, index })}
          />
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
            <p
              className={
                query.trim() && results.length ? 'search-count' : 'sr-only'
              }
              role="status"
            >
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
                  tabIndex={-1}
                  id={'pakej-' + p.id}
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
                    {p.subjects.map((sub, subIdx) => (
                      <div key={sub.id} className="subject-item">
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
                          <button
                            type="button"
                            className="subject-btn"
                            aria-haspopup="dialog"
                            onClick={() =>
                              setActiveSubject({ pkgId: p.id, index: subIdx })
                            }
                          >
                            <span className="subject-btn-title">
                              {subjectMatchesQuery(sub.title, [], query) ? (
                                <mark>{sub.title}</mark>
                              ) : (
                                sub.title
                              )}
                            </span>
                            <span className="subject-btn-cue">
                              Sinopsis · {sub.topics.length} topik{' '}
                              <ArrowUpRight size={15} />
                            </span>
                          </button>
                        </h4>
                        {subjectMatchesQuery(sub.synopsis, [], query) && (
                          <p className="subject-synopsis-preview">
                            <mark>{sub.synopsis}</mark>
                          </p>
                        )}
                        {subjectMatchesQuery('', sub.topics, query) && (
                          <ul>
                            {sub.topics
                              .filter((topic) =>
                                subjectMatchesQuery(topic, [], query),
                              )
                              .map((topic) => (
                                <li key={topic}>
                                  <mark>{topic}</mark>
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                    ))}
                    <ShareLink
                      fragment={'pakej-' + p.id}
                      title={p.label}
                      label={'Kongsi ' + p.label}
                    />
                  </div>
                </article>
              );
            })}
          </>
        )}
        <GuideFiles />
      </div>
      {activeSubject &&
        (() => {
          const pkg = PACKAGES.find((item) => item.id === activeSubject.pkgId);
          if (!pkg) return null;
          return (
            <SubjectDialog
              pkg={pkg}
              subjectIndex={activeSubject.index}
              chosen={ids.includes(pkg.id)}
              query={query}
              onNavigate={(index) => {
                if (location.hash.startsWith('#sinopsis-'))
                  history.replaceState(
                    history.state,
                    '',
                    '#sinopsis-' + pkg.subjects[index].id,
                  );
                setActiveSubject({ pkgId: pkg.id, index });
              }}
              onTogglePackage={toggle}
              onClose={() => {
                if (location.hash.startsWith('#sinopsis-'))
                  history.replaceState(
                    history.state,
                    '',
                    '#subjek-' + pkg.subjects[activeSubject.index].id,
                  );
                setActiveSubject(null);
              }}
            />
          );
        })()}
    </section>
  );
}
