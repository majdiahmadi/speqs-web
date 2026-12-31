import { ShareLink } from './ShareLink';
import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Plus,
  TriangleAlert,
  Radio,
  MonitorPlay,
} from 'lucide-react';
import { PACKAGES, type PackageId } from '../data/speqsData';
import { archiveId, historicalClashes } from '../utils/timetable';
import { calculateFeeSummary } from '../utils/enrollment';
import { byId, days, learningFocus, type StudyPlan } from '../utils/planner';

interface Props {
  plan: StudyPlan;
  onTogglePackage: (id: PackageId) => void;
}
function Pick({ id, plan, onTogglePackage }: { id: PackageId } & Props) {
  const picked = plan.packageIds.includes(id);
  return (
    <button
      className="choose"
      aria-pressed={picked}
      aria-label={(picked ? 'Dipilih, ' : 'Pilih ') + byId[id].label}
      onClick={() => onTogglePackage(id)}
    >
      {picked ? <Check size={16} /> : <Plus size={16} />}
      {picked ? 'Dipilih' : 'Pilih'}
    </button>
  );
}

export function Compare({
  initialPair,
  plan,
  onTogglePackage,
  onOpenSubject,
}: Props & {
  initialPair?: [PackageId, PackageId];
  onOpenSubject?: (pkgId: PackageId, index: number) => void;
}) {
  const [pair, setPair] = useState<PackageId[]>(
    () =>
      initialPair ??
      [...new Set([...plan.packageIds, ...PACKAGES.map((p) => p.id)])].slice(
        0,
        2,
      ),
  );
  const clashes = historicalClashes(pair);
  const courses = pair.map((id) => byId[id]);
  return (
    <div className="compare">
      <h3>Bandingkan dua pakej</h3>
      <div className="pair">
        {courses.map((course, i) => (
          <div key={i}>
            <select
              aria-label={i ? 'Pakej kedua' : 'Pakej pertama'}
              value={course.id}
              onChange={(e) => {
                const id = e.target.value as PackageId;
                setPair(
                  pair.map((old, j) =>
                    i === j ? id : old === id ? course.id : old,
                  ),
                );
              }}
            >
              {PACKAGES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <small>
              {course.day} · {course.subjects.length} subjek
            </small>
          </div>
        ))}
      </div>
      <ShareLink
        key={pair.join()}
        fragment={'banding-' + pair.join('-')}
        label="Kongsi perbandingan"
        title={courses.map((c) => c.label).join(' dan ')}
      />
      <h4>Fokus pembelajaran</h4>
      <div className="pair">
        {courses.map((p) => (
          <p key={p.id}>{learningFocus[p.id]}</p>
        ))}
      </div>
      <h4>Subjek</h4>
      <div className="pair">
        {courses.map((p) => (
          <ul key={p.id} aria-label={'Subjek ' + p.label}>
            {p.subjects.map((s, idx) => (
              <li key={s.id}>
                {onOpenSubject ? (
                  <button
                    type="button"
                    className="compare-subject-btn"
                    aria-haspopup="dialog"
                    onClick={() => onOpenSubject(p.id, idx)}
                  >
                    {s.title}
                  </button>
                ) : (
                  s.title
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="pair">
        {courses.map((p) => (
          <Pick
            key={p.id}
            id={p.id}
            plan={plan}
            onTogglePackage={onTogglePackage}
          />
        ))}
      </div>
      {courses[0].day === courses[1].day && (
        <p className="warning">
          <TriangleAlert size={18} />
          Kedua-dua pakej pada hari {courses[0].day}.{' '}
          {clashes.length > 0 &&
            'Dalam jadual 2026, ' + clashes.length + ' slot bertembung. '}
          Sahkan waktu pengambilan baharu dengan urus setia.
        </p>
      )}
      <a className="doc" href="#jadual">
        Susun jadual <ArrowRight size={17} />
      </a>
    </div>
  );
}

export function Timetable({
  plan,
  onTogglePackage,
  onToggleMode,
}: Props & { onToggleMode: (id: PackageId) => void }) {
  const { recordedIds, packageIds } = plan;
  const clashes = historicalClashes(packageIds);
  const { overlapDays } = calculateFeeSummary(packageIds);
  return (
    <div className="weekend">
      <div className="planner-heading">
        <h3 tabIndex={-1}>Jadual hujung minggu</h3>
        <a className="archive-link doc" href={'#' + archiveId}>
          <CalendarDays size={19} />
          Arkib jadual 2026
          <ArrowRight size={17} />
        </a>
      </div>
      <p>
        Pilih kelas yang ingin diikuti secara langsung. Kelas lain pada hari
        yang sama ditandakan sebagai rakaman. Sahkan waktu sebenar dengan urus
        setia.
      </p>
      <details className="mode-guide">
        <summary>
          Langsung atau rakaman?<span aria-hidden="true">+</span>
        </summary>
        <dl>
          <div>
            <dt>
              <Radio size={18} /> Langsung
            </dt>
            <dd>
              Masuk melalui pautan kelas pada waktu yang ditetapkan. Pilih satu
              kelas langsung setiap hari jika waktunya bertembung.
            </dd>
          </div>
          <div>
            <dt>
              <MonitorPlay size={18} /> Rakaman
            </dt>
            <dd>
              Tonton selepas urus setia berkongsi rakaman dalam kumpulan pakej.
              Sesuai jika waktu kelas bertembung atau anda bekerja pada hujung
              minggu.
            </dd>
          </div>
        </dl>
        <small>
          Anda boleh menukar pilihan di bawah. Pilihan ini hanya untuk merancang
          cara belajar.
        </small>
      </details>
      {packageIds.length > 0 && (
        <div className="quick-plan" aria-live="polite">
          {packageIds.map((id) => (
            <a key={id} href={'#kelas-' + id}>
              {byId[id].label} · {byId[id].day} ·{' '}
              {recordedIds.includes(id) ? 'Rakaman' : 'Langsung'}
            </a>
          ))}
        </div>
      )}
      <div className="week-grid">
        {days.map((day) => {
          const courses = PACKAGES.filter((p) => p.day === day);
          const count = clashes.filter((group) => group[0].day === day).length;
          const picked = courses.filter((p) => packageIds.includes(p.id));
          return (
            <section key={day} aria-label={'Kelas ' + day}>
              <h4>
                {day}
                <small>{picked.length} dipilih</small>
              </h4>
              {courses.map((p) => {
                const selected = packageIds.includes(p.id);
                const recorded = recordedIds.includes(p.id);
                return (
                  <div className="period" id={'kelas-' + p.id} key={p.id}>
                    <div className="row">
                      <strong>{p.label}</strong>
                      <Pick
                        id={p.id}
                        plan={plan}
                        onTogglePackage={onTogglePackage}
                      />
                    </div>
                    <p>{p.summary}</p>
                    {selected && (
                      <div
                        className="mode"
                        role="group"
                        aria-label={'Cara belajar ' + p.label}
                      >
                        <button
                          aria-pressed={!recorded}
                          onClick={() => {
                            if (recorded) onToggleMode(p.id);
                          }}
                        >
                          <Radio size={16} />
                          Langsung
                        </button>
                        <button
                          aria-pressed={recorded}
                          onClick={() => {
                            if (!recorded) onToggleMode(p.id);
                          }}
                        >
                          <MonitorPlay size={16} />
                          Rakaman
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              {overlapDays.includes(day) && (
                <p className="warning">
                  <TriangleAlert size={18} />
                  Waktu kelas {picked.map((p) => p.id).join(', ')} mungkin
                  bertembung.{' '}
                  {count > 0 &&
                    'Pada tahun 2026, ' +
                      count +
                      ' slot bertembung antara 9.00 hingga 11.00 pagi.'}
                </p>
              )}
            </section>
          );
        })}
      </div>
      <div className="week-summary">
        <span role="status">
          {packageIds.length
            ? packageIds.length -
              recordedIds.length +
              ' langsung · ' +
              recordedIds.length +
              ' rakaman'
            : 'Belum ada pakej dipilih'}
        </span>
        {packageIds.length > 0 && (
          <a href="#pilihan" className="doc">
            Semak pilihan <ArrowRight size={17} />
          </a>
        )}
      </div>
    </div>
  );
}
