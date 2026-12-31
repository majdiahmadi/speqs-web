import { present, dismiss, panelEvents } from '../utils/motion';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, X, Check } from 'lucide-react';
import {
  byId,
  interests,
  suggest,
  type Preferences,
  type StudyPlan,
} from '../utils/planner';
import { FinderResult } from './FinderResult';

type Step = 'interest' | 'level' | 'mode' | 'day' | 'result';
type Alternative = 'recording' | 'change' | 'schedule';
const stepTitles = {
  interest: 'Apa yang anda mahu pelajari?',
  level: 'Sejauh mana pengalaman anda?',
  mode: 'Bagaimana anda mahu belajar?',
  day: 'Bila anda boleh hadir secara langsung?',
  result: 'Cadangan untuk anda',
};

function Choices<T extends string>({
  options,
  value,
  onPick,
}: {
  options: readonly (readonly [T, string, string?])[];
  value?: T;
  onPick: (key: T) => void;
}) {
  return (
    <fieldset className="questions" aria-labelledby="finder-title">
      <div>
        {options.map(([key, label, description]) => (
          <label key={key}>
            <input
              type="radio"
              name="finder-answer"
              value={key}
              checked={value === key}
              onChange={() => onPick(key)}
            />
            <span>
              {label}
              {description && <small>{description}</small>}
            </span>
            {value === key && (
              <Check className="answer-check" aria-hidden="true" size={18} />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PackageFinder({
  dialog: ref,
  plan,
  onApply,
}: {
  dialog: React.RefObject<HTMLDialogElement | null>;
  plan: StudyPlan;
  onApply: (next: StudyPlan, destination: 'jadual' | 'hubungi') => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<Step>('interest');
  const [back, setBack] = useState(false);
  const [answers, setAnswers] = useState<Partial<Preferences>>({});
  const [alternative, setAlternative] = useState<Alternative>();
  const [count, setCount] = useState(1);
  const { level, interest, mode, day } = answers;
  const steps: Step[] =
    mode === 'recorded'
      ? ['interest', 'level', 'mode', 'result']
      : ['interest', 'level', 'mode', 'day', 'result'];
  const index = steps.indexOf(step);
  const stage = step === 'result' ? 4 : Math.min(index + 1, 3);
  const stageName = {
    interest: 'Minat',
    level: 'Pengalaman',
    mode: 'Kehadiran',
    day: 'Kehadiran',
    result: 'Cadangan',
  }[step];
  const attendance = mode === 'recorded' ? 'both' : day;
  const preferences: Preferences | null =
    level && interest !== undefined && mode && attendance
      ? { level, interest, mode, day: attendance, count }
      : null;
  const original = preferences && suggest(preferences);
  const missed = original?.missedInterest;
  const resolved =
    preferences && missed && alternative === 'recording'
      ? { ...preferences, mode: 'mixed' as const }
      : preferences && missed && alternative === 'change'
        ? { ...preferences, day: missed.day }
        : preferences;
  const ready = resolved && (!missed || alternative) ? suggest(resolved) : null;
  const blocked = step === 'result' ? !ready : answers[step] === undefined;
  const title =
    step === 'result' && missed ? 'Minat atau hari pilihan?' : stepTitles[step];

  function answer(update: Partial<Preferences>) {
    setAnswers({ ...answers, ...update });
    setAlternative(undefined);
    setCount(1);
  }
  function go(next: Step) {
    setBack(steps.indexOf(next) < index);
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      ref.current?.scrollTo(0, 0);
    });
  }
  function reset() {
    setAnswers({});
    setAlternative(undefined);
    setCount(1);
    go('interest');
  }
  function apply(destination: 'jadual' | 'hubungi') {
    if (!ready) return;
    onApply(ready.plan, destination);
    ref.current?.close();
    location.hash = destination;
    requestAnimationFrame(() => {
      const target = document.getElementById(destination);
      const focus =
        destination === 'jadual'
          ? document.querySelector<HTMLElement>('.weekend h3')
          : target;
      focus?.focus({ preventScroll: true });
      target?.scrollIntoView();
    });
  }

  return (
    <>
      <button
        className="btn find-trigger"
        onClick={() => present(ref.current)}
        aria-haspopup="dialog"
      >
        <Compass size={20} /> Cari pakej saya
      </button>
      <dialog
        {...panelEvents}
        className="finder"
        aria-labelledby="finder-title"
        ref={ref}
        onToggle={(e) => {
          if (e.currentTarget.open) {
            heading.current?.focus({ preventScroll: true });
            e.currentTarget.scrollTo(0, 0);
          }
        }}
        onClick={(e) => {
          if (e.target === ref.current) dismiss(ref.current);
        }}
      >
        <div>
          <div className="row">
            <span className="progress-label" id="finder-progress">
              {stageName} · <span>{stage} daripada 4</span>
            </span>
            <button
              className="icon-btn"
              aria-label="Tutup panduan"
              onClick={() => dismiss(ref.current)}
            >
              <X />
            </button>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span
              style={{
                transform:
                  'scaleX(' + (step === 'mode' ? 0.625 : stage / 4) + ')',
              }}
            />
          </div>
          <div
            key={step}
            data-step={step}
            className={'finder-step' + (back ? ' back' : '')}
          >
            <h2
              id="finder-title"
              aria-describedby="finder-progress"
              ref={heading}
              tabIndex={-1}
            >
              {title}
            </h2>
            {step === 'interest' && (
              <>
                <p className="finder-guide">
                  Pilih satu bidang dahulu. Anda boleh ubah pilihan pada
                  bila-bila masa.
                </p>
                <Choices
                  options={interests.map(
                    (item, i) => [String(i), item.label] as const,
                  )}
                  value={interest?.toString()}
                  onPick={(key) => answer({ interest: Number(key) })}
                />
              </>
            )}
            {step === 'level' && interest !== undefined && (
              <>
                <p className="finder-guide">
                  {interests[interest].subjects.length
                    ? 'Bidang pilihan anda ialah ' +
                      interests[interest].label +
                      '. '
                    : ''}
                  Tiada syarat kelayakan akademik atau had umur.
                </p>
                <Choices
                  options={
                    [
                      ['new', 'Baru bermula', 'Saya mahu belajar dari asas.'],
                      [
                        'familiar',
                        'Sudah ada asas',
                        'Saya mahu mendalami bidang ini.',
                      ],
                    ] as const
                  }
                  value={level}
                  onPick={(value) => answer({ level: value })}
                />
              </>
            )}
            {step === 'mode' && (
              <>
                <p className="finder-guide">
                  Kuliah berlangsung dalam talian selama 16 minggu. Rakaman
                  disediakan jika anda terlepas kelas.
                </p>
                <Choices
                  options={
                    [
                      [
                        'live',
                        'Langsung sahaja',
                        'Saya mahu hadir mengikut jadual kelas.',
                      ],
                      [
                        'mixed',
                        'Langsung dan rakaman',
                        'Saya boleh menonton rakaman jika waktu bertembung.',
                      ],
                      [
                        'recorded',
                        'Rakaman sahaja',
                        'Saya mahu belajar mengikut masa sendiri.',
                      ],
                    ] as const
                  }
                  value={mode}
                  onPick={(value) => answer({ mode: value })}
                />
              </>
            )}
            {step === 'day' && (
              <>
                <p className="finder-guide">
                  Kami cadangkan satu pakej langsung sehari untuk mengelakkan
                  pertindihan waktu.
                </p>
                <Choices
                  options={
                    [
                      ['Sabtu', 'Sabtu'],
                      ['Ahad', 'Ahad'],
                      ['both', 'Kedua-dua hari'],
                    ] as const
                  }
                  value={day}
                  onPick={(value) => answer({ day: value })}
                />
              </>
            )}
            {step === 'result' && (
              <>
                {missed && original && (
                  <div className="finder-conflict">
                    <h3>Padanan minat · {missed.label}</h3>
                    <p>{missed.summary}</p>
                    <p>
                      Kelas ini pada hari {missed.day}. Tiada kelas langsung
                      yang sepadan dengan minat anda pada hari {day}.
                    </p>
                    <Choices
                      value={alternative}
                      options={
                        [
                          [
                            'recording',
                            'Ikuti ' + missed.label + ' melalui rakaman',
                          ],
                          [
                            'change',
                            'Tukar ke hari ' +
                              missed.day +
                              ' untuk ' +
                              missed.label,
                          ],
                          [
                            'schedule',
                            'Kekal pada hari ' +
                              day +
                              ' dengan ' +
                              byId[original.suggestions[0].id].label,
                            byId[original.suggestions[0].id].summary,
                          ],
                        ] as const
                      }
                      onPick={(value) => {
                        setAlternative(value);
                        setCount(1);
                      }}
                    />
                  </div>
                )}
                {ready && resolved && (
                  <FinderResult
                    result={ready}
                    preferences={resolved}
                    current={plan}
                    onCount={setCount}
                    onEnquire={() => apply('hubungi')}
                    onReset={reset}
                  />
                )}
              </>
            )}
          </div>
          <div className="finder-end row">
            {index > 0 ? (
              <button className="doc" onClick={() => go(steps[index - 1])}>
                <ArrowLeft size={16} /> Kembali
              </button>
            ) : (
              <button className="doc" onClick={reset}>
                Set semula
              </button>
            )}
            <button
              className="btn"
              disabled={blocked}
              onClick={() =>
                step === 'result' ? apply('jadual') : go(steps[index + 1])
              }
            >
              {step === 'result'
                ? 'Guna cadangan'
                : steps[index + 1] === 'result'
                  ? 'Lihat cadangan'
                  : 'Seterusnya'}
              {step === 'result' ? (
                <Check size={18} />
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
