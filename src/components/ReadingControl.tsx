import { present, dismiss, panelEvents } from '../utils/motion';
import { useSyncExternalStore, useRef } from 'react';
import { X } from 'lucide-react';
import { SheetGrip } from './MobileSheet';

const changeEvent = 'speqs-display-change';
const readingKey = 'speqs-reading';
const dataKey = 'speqs-data';

function apply(key: string, value: string | null) {
  const root = document.documentElement;
  if (key === readingKey)
    root.dataset.reading = value === 'large' ? 'large' : 'standard';
  if (key === dataKey) {
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    root.dataset.media =
      value === 'limited' || (!value && connection?.saveData)
        ? 'limited'
        : 'full';
  }
}
try {
  apply(dataKey, localStorage.getItem(dataKey));
} catch {
  apply(dataKey, null);
}

function subscribe(listener: () => void) {
  function sync(e: StorageEvent) {
    if (!e.key || e.key === readingKey) apply(readingKey, e.newValue);
    if (!e.key || e.key === dataKey) apply(dataKey, e.newValue);
    listener();
  }
  window.addEventListener('storage', sync);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener(changeEvent, listener);
  };
}
function update(key: string, value: string) {
  apply(key, value);
  window.dispatchEvent(new Event(changeEvent));
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Keep this page usable without storage. */
  }
}
export function useLowData() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.media === 'limited',
  );
}
export function ReadingControl() {
  const dialog = useRef<HTMLDialogElement>(null);
  const large = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.reading === 'large',
  );
  const limited = useLowData();
  return (
    <>
      <button
        type="button"
        className="icon-btn reading"
        aria-haspopup="dialog"
        onClick={() => present(dialog.current)}
        aria-label="Tetapan bacaan dan data"
        title="Tetapan bacaan dan data"
        data-active={limited || large}
      >
        <span aria-hidden="true">Aa</span>
      </button>
      <dialog
        {...panelEvents}
        ref={dialog}
        className="preferences mobile-sheet"
        aria-label="Tetapan bacaan dan data"
        onClick={(e) => {
          if (e.currentTarget === e.target) dismiss(dialog.current);
        }}
      >
        <div>
          <SheetGrip />
          <div className="row">
            <strong>Tetapan paparan</strong>
            <button
              className="icon-btn"
              onClick={() => dismiss(dialog.current)}
              aria-label="Tutup tetapan"
            >
              <X size={20} />
            </button>
          </div>
          <label>
            <input
              type="checkbox"
              checked={large}
              onChange={() => update(readingKey, large ? 'standard' : 'large')}
            />
            <span>
              Mod mudah baca
              <small>Besarkan teks, butang dan jarak baris.</small>
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={limited}
              onChange={() => update(dataKey, limited ? 'full' : 'limited')}
            />
            <span>
              Jimat data
              <small>
                Hadkan foto dan pratonton video sehingga anda memilih untuk
                melihatnya.
              </small>
            </span>
          </label>
        </div>
      </dialog>
    </>
  );
}
