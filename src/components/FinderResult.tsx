import { MessageCircle, BookOpen, Check } from 'lucide-react';
import { PACKAGES, PROGRAM_INFO, TESTIMONIALS } from '../data/speqsData';
import { learningGoal } from '../data/learning';
import { calculateFeeSummary } from '../utils/enrollment';
import {
  byId,
  interests,
  type Preferences,
  type StudyPlan,
  type suggest,
} from '../utils/planner';
import { PlanCard } from './GuideFiles';

type Result = ReturnType<typeof suggest>;
function ParticipantVoice({ plan }: { plan: StudyPlan }) {
  const recording = plan.recordedIds.length > 0;
  const id = recording ? 't3' : plan.packageIds.includes('B') ? 't2' : 't4';
  const story = TESTIMONIALS.find((item) => item.id === id);
  if (!story) return null;
  // A past participant's experience, with its own package and intake attribution.
  const excerpt = story.finderExcerpt ?? story.excerpt;
  if (!excerpt) return null;
  return (
    <figure className="finder-voice">
      <blockquote>“{excerpt}”</blockquote>
      <figcaption>
        {story.intakeLabel} · {story.packageBadge}
        <small>{story.sourceLabel}</small>
      </figcaption>
    </figure>
  );
}

export function FinderResult({
  result,
  preferences,
  current,
  onCount,
  onEnquire,
  onReset,
}: {
  result: Result;
  preferences: Preferences;
  current: StudyPlan;
  onCount: (value: number) => void;
  onEnquire: () => void;
  onReset: () => void;
}) {
  const { plan, suggestions } = result;
  const { level, mode, day, interest } = preferences;
  const focus = interests[interest];
  const limit = mode === 'live' ? (day === 'both' ? 2 : 1) : PACKAGES.length;
  const fees = calculateFeeSummary(plan.packageIds);
  const changed =
    current.packageIds.length > 0 &&
    (current.packageIds.join() !== plan.packageIds.join() ||
      current.recordedIds.join() !== plan.recordedIds.join());
  const primary = byId[suggestions[0].id];
  const newLearner = level === 'new';
  const starter = primary.id === 'A';
  const reason = newLearner
    ? starter
      ? 'Mulakan dengan asas tajwid, al-Quran dan hadis. Tiada peperiksaan.'
      : 'Jika anda baru bermula, semak asas yang diperlukan dengan urus setia. Pakej A juga menawarkan pengajian asas.'
    : starter
      ? 'Anda boleh mengukuhkan asas sebelum mendalami bidang lain.'
      : 'Dengan asas yang anda miliki, anda boleh terus memilih pakej ini tanpa mengambil Pakej A.';
  return (
    <div className="finder-result">
      <div className="finder-total" role="status" aria-atomic="true">
        <div>
          <strong>
            {fees.count === 1 ? primary.label : fees.count + ' pakej'}
          </strong>
          <small>
            16 minggu ·{' '}
            {fees.selectedPackages.reduce((n, p) => n + p.subjects.length, 0)}{' '}
            subjek
          </small>
        </div>
        <div>
          <strong className="fee-value" key={fees.estimatedTotal}>
            RM{fees.estimatedTotal?.toLocaleString('en-MY')}
          </strong>
          <small>Termasuk pendaftaran</small>
        </div>
      </div>
      {limit > 1 && (
        <label className="finder-count">
          Bilangan pakej
          <select
            value={fees.count}
            onChange={(e) => onCount(Number(e.target.value))}
          >
            {PACKAGES.slice(0, limit).map((p, i) => (
              <option key={p.id} value={i + 1}>
                {i + 1} pakej
              </option>
            ))}
          </select>
        </label>
      )}
      {changed && (
        <p className="warning">
          Jika diteruskan, cadangan ini akan menggantikan Pakej{' '}
          {current.packageIds.join(', ')}. Anda boleh pilih “Undur” di bahagian
          Pilihan anda.
        </p>
      )}
      {suggestions.map(({ id, reason: matchReason }) => {
        const pkg = byId[id];
        const subject = pkg.subjects.find((s) => focus.subjects.includes(s.id));
        const recorded = plan.recordedIds.includes(id);
        return (
          <section key={id} className="match">
            <h3>
              {fees.count === 1 ? 'Fokus pengajian' : pkg.label}
              <small>
                {pkg.day} · {recorded ? 'Rakaman' : 'Langsung'}
              </small>
            </h3>
            {subject ? (
              <p>
                <strong>{subject.title}</strong> · {learningGoal(subject.id)}
              </p>
            ) : (
              <p>
                {pkg.summary} {matchReason}
              </p>
            )}
            <details>
              <summary>
                <BookOpen size={17} aria-hidden="true" /> Lihat{' '}
                {pkg.subjects.length} subjek<span aria-hidden="true">+</span>
              </summary>
              {pkg.subjects.map((s) => (
                <div key={s.id} className="finder-subject">
                  <strong>{s.title}</strong>
                  <small>{s.topics.join(' · ')}</small>
                </div>
              ))}
            </details>
          </section>
        );
      })}
      <div className="why-plan">
        <p>
          <Check size={17} />
          {reason}
        </p>
        <p>
          <Check size={17} />
          {plan.recordedIds.length
            ? 'Tonton rakaman mengikut masa anda. Sahkan cara mengaksesnya dengan urus setia.'
            : 'Kelas pada hari ' +
              fees.selectedPackages.map((p) => p.day).join(' dan ') +
              ' sesuai dengan hari pilihan anda. Sahkan waktu kelas dengan urus setia.'}
        </p>
      </div>
      <small>
        {fees.count > 1
          ? 'RM' + PROGRAM_INFO.pricing.normalSingle + ' setiap pakej. '
          : ''}
        Bayaran penuh atau {PROGRAM_INFO.installmentCount} kali ansuran.
      </small>
      <p className="finder-guide">
        “Guna cadangan” membawa anda ke jadual. Pendaftaran dibuat melalui urus
        setia.
      </p>
      <div className="finder-actions">
        <PlanCard plan={plan} />
        <button type="button" className="doc" onClick={onEnquire}>
          <MessageCircle size={17} /> Semak pertanyaan WhatsApp
        </button>
        <button type="button" className="doc" onClick={onReset}>
          Mula semula
        </button>
      </div>
      <ParticipantVoice plan={plan} />
    </div>
  );
}
