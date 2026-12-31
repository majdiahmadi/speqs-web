import { PlanCard } from './GuideFiles';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, X, Check } from 'lucide-react';
import { calculateFeeSummary } from '../utils/enrollment';
import { PACKAGES } from '../data/speqsData';
import {
  byId,
  interests,
  suggest,
  type Preferences,
  type StudyPlan,
} from '../utils/planner';

function Choices<T extends string>({
  title,
  options,
  value,
  onPick,
}: {
  title: string;
  options: readonly (readonly [T, string])[];
  value: T | undefined;
  onPick: (key: T) => void;
}) {
  return (
    <fieldset className="questions">
      <legend>{title}</legend>
      <div>
        {options.map(([key, label]) => (
          <label key={key}>
            <input
              type="radio"
              name={title}
              checked={value === key}
              onChange={() => onPick(key)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type Answers = Partial<Preferences>;
export function PackageFinder({
  dialog: ref,
  plan,
  onApply,
}: {
  dialog: React.RefObject<HTMLDialogElement | null>;
  plan: StudyPlan;
  onApply: (next: StudyPlan) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [back, setBack] = useState(false);
  const [answers, set] = useState<Answers>({ count: 1 });
  const { level, interest, day, mode, count } = answers;
  const ready =
    level && interest !== undefined && mode && day && count
      ? suggest({ level, interest, mode, day, count })
      : null;
  function go(index: number) {
    setBack(index < step);
    setStep(index);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      ref.current?.scrollTo(0, 0);
    });
  }
  function reset() {
    set({ count: 1 });
    go(0);
  }
  function submit() {
    if (step < 2) {
      go(step + 1);
      return;
    }
    if (!ready) return;
    onApply(ready.plan);
    ref.current?.close();
    location.hash = 'jadual';
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>('.weekend h3')
        ?.focus({ preventScroll: true });
      document.getElementById('jadual')?.scrollIntoView();
    });
  }
  return (
    <>
      <button
        className="btn find-trigger"
        onClick={() => {
          ref.current?.showModal();
        }}
        aria-haspopup="dialog"
      >
        <Compass size={20} />
        Cari pakej saya
      </button>
      <dialog
        className="finder"
        aria-labelledby="finder-title"
        ref={ref}
        onToggle={(e) => {
          if (e.currentTarget.open)
            heading.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div>
          <div className="row">
            <span className="progress-label">
              Panduan pakej · {step + 1} daripada 3
            </span>
            <button
              className="icon-btn"
              aria-label="Tutup panduan"
              onClick={() => ref.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: ((step + 1) * 100) / 3 + '%' }} />
          </div>
          <div key={step} className={back ? 'finder-step back' : 'finder-step'}>
            <h2 id="finder-title" tabIndex={-1} ref={heading}>
              {
                [
                  'Minat dan pengalaman',
                  'Masa dan cara belajar',
                  'Cadangan untuk anda',
                ][step]
              }
            </h2>
            {step === 0 && (
              <>
                <p className="finder-guide">
                  Pilih minat anda, kemudian tentukan masa belajar. Anda boleh
                  ubah cadangan sebelum menghubungi urus setia.
                </p>
                <Choices
                  title="Sejauh mana anda mengenali bidang ini?"
                  value={level}
                  options={
                    [
                      ['new', 'Baru bermula'],
                      ['familiar', 'Sudah ada asas'],
                    ] as const
                  }
                  onPick={(level) => set({ ...answers, level })}
                />
                <Choices
                  title="Apa yang paling anda minati?"
                  value={interest?.toString()}
                  options={interests.map(
                    (item, i) => [String(i), item.label] as const,
                  )}
                  onPick={(i) => set({ ...answers, interest: Number(i) })}
                />
              </>
            )}
            {step === 1 && (
              <>
                <Choices
                  title="Bagaimana anda mahu belajar?"
                  value={mode}
                  options={
                    [
                      ['live', 'Langsung sahaja'],
                      ['mixed', 'Langsung dan rakaman'],
                      ['recorded', 'Rakaman sahaja'],
                    ] as const
                  }
                  onPick={(mode) =>
                    set({
                      ...answers,
                      mode,
                      day: mode === 'recorded' ? 'both' : day,
                    })
                  }
                />
                {mode !== 'recorded' && (
                  <Choices
                    title="Bila anda boleh hadir secara langsung?"
                    value={day}
                    options={
                      [
                        ['Sabtu', 'Sabtu'],
                        ['Ahad', 'Ahad'],
                        ['both', 'Kedua-dua hari'],
                      ] as const
                    }
                    onPick={(day) => set({ ...answers, day })}
                  />
                )}
                <label className="quantity">
                  Berapa pakej yang anda mahu?
                  <select
                    value={count}
                    onChange={(e) =>
                      set({ ...answers, count: Number(e.target.value) })
                    }
                  >
                    {PACKAGES.map((p, i) => (
                      <option key={p.id} value={i + 1}>
                        {i + 1} pakej
                      </option>
                    ))}
                  </select>
                </label>
                <small>
                  Untuk mengurangkan risiko pertindihan, kami cadangkan satu
                  kelas langsung sehari.
                </small>
              </>
            )}
            {step === 2 && ready && (
              <>
                {ready.suggestions.length < (count ?? 1) && (
                  <p className="warning">
                    Hanya {ready.suggestions.length} pakej dicadangkan untuk
                    kelas langsung pada hari pilihan anda. Benarkan rakaman
                    untuk menambah pakej.
                  </p>
                )}
                {ready.missedInterest && (
                  <p className="warning">
                    {ready.missedInterest.label} lebih sepadan dengan minat anda
                    tetapi kelasnya pada hari {ready.missedInterest.day}. Pilih
                    rakaman atau ubah hari untuk mempertimbangkan pakej ini.
                  </p>
                )}
                {level === 'new' && !ready.plan.packageIds.includes('A') && (
                  <p>
                    Pakej A ialah kelas asas pada hari Sabtu. Untuk pakej lain,
                    semak tahap asas yang diperlukan dengan urus setia.
                  </p>
                )}
                <p>
                  <strong>
                    Jumlah yuran RM
                    {calculateFeeSummary(
                      ready.plan.packageIds,
                    ).estimatedTotal?.toLocaleString('en-MY')}
                  </strong>{' '}
                  termasuk pendaftaran.
                </p>
                {ready.suggestions.map(({ id, reason }) => (
                  <div key={id} className="match">
                    <h3>
                      {byId[id].label}{' '}
                      <small>
                        {byId[id].day} ·{' '}
                        {ready.plan.recordedIds.includes(id)
                          ? 'Rakaman'
                          : 'Langsung'}
                      </small>
                    </h3>
                    <p>{byId[id].summary}</p>
                    <small>{reason}</small>
                  </div>
                ))}
                <p className="finder-guide">
                  Tekan “Guna cadangan” untuk menyemak jadual. Kemudian pilih
                  “Semak pilihan” untuk mendapatkan pelan PDF atau bertanya
                  melalui WhatsApp.
                </p>
                <PlanCard plan={ready.plan} />
                <button className="doc" onClick={reset}>
                  Mula semula
                </button>
                {plan.packageIds.length > 0 && (
                  <small>
                    Jika diterima, cadangan ini akan menggantikan pilihan dan
                    jadual anda untuk Pakej {plan.packageIds.join(', ')}.
                  </small>
                )}
              </>
            )}
          </div>
          <div className="finder-end row">
            {step > 0 ? (
              <button className="doc" onClick={() => go(step - 1)}>
                <ArrowLeft size={16} />
                Kembali
              </button>
            ) : (
              <button className="doc" onClick={reset}>
                Set semula
              </button>
            )}
            <button
              className="btn"
              disabled={step === 0 ? !level || interest === undefined : !ready}
              onClick={submit}
            >
              {step === 0
                ? 'Seterusnya'
                : step === 1
                  ? 'Lihat cadangan'
                  : 'Guna cadangan'}
              {step === 2 ? <Check size={18} /> : <ArrowRight size={18} />}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
