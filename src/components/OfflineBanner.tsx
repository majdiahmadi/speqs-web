import { useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';

function subscribe(notify: () => void) {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

export function useOffline() {
  return useSyncExternalStore(subscribe, () => !navigator.onLine);
}

export function OfflineBanner() {
  if (!useOffline()) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[var(--notice-warn-border)] bg-[var(--notice-warn-bg)] px-4 py-2.5 text-sm text-[var(--notice-warn-fg)] max-[310px]:px-3"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 text-center">
        <WifiOff
          className="h-4 w-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>
          Sambungan internet terputus. Maklumat pakej, topik dan soalan lazim
          masih boleh dibaca, namun pautan WhatsApp serta video memerlukan
          internet.
        </span>
      </div>
    </div>
  );
}
