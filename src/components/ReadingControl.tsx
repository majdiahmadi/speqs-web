import { useEffect, useState } from 'react';

const key = 'speqs-reading';
export function ReadingControl() {
  const [large, setLarge] = useState(
    () => document.documentElement.dataset.reading === 'large',
  );
  useEffect(() => {
    function sync(e: StorageEvent) {
      if (e.key === key) setLarge(e.newValue === 'large');
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.reading = large ? 'large' : 'standard';
  }, [large]);
  function toggle() {
    setLarge(!large);
    try {
      localStorage.setItem(key, large ? 'standard' : 'large');
    } catch {
      /* Works for this page when browser storage is disabled. */
    }
  }
  return (
    <button
      type="button"
      className="icon-btn reading"
      aria-label="Teks besar"
      aria-pressed={large}
      title={large ? 'Gunakan saiz teks biasa' : 'Besarkan teks'}
      onClick={toggle}
    >
      <span aria-hidden="true">Aa</span>
    </button>
  );
}
