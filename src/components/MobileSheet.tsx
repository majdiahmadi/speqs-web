import { useRef, useSyncExternalStore, type ReactNode } from 'react';
import { X } from 'lucide-react';

const phone = window.matchMedia('screen and (max-width: 760px)');
function subscribe(notify: () => void) {
  phone.addEventListener('change', notify);
  return () => phone.removeEventListener('change', notify);
}
export function useMobile() {
  return useSyncExternalStore(subscribe, () => phone.matches);
}

// Only the grip captures drags. The content keeps native scrolling and zoom.
export function SheetGrip() {
  const drag = useRef<{ id: number; y: number } | null>(null);
  if (!useMobile()) return null;
  return (
    <div
      className="sheet-grip"
      aria-hidden="true"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        const distance = Math.max(0, e.clientY - drag.current.y);
        e.currentTarget
          .closest('dialog')
          ?.style.setProperty('--drag', distance + 'px');
      }}
      onPointerUp={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        const dialog = e.currentTarget.closest('dialog');
        if (e.clientY - drag.current.y >= 72) dialog?.close();
      }}
      onLostPointerCapture={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        e.currentTarget.closest('dialog')?.style.removeProperty('--drag');
      }}
    />
  );
}

export function Sheet({
  title,
  trigger,
  children,
  className,
}: {
  title: string;
  trigger: ReactNode;
  children: ReactNode;
  className: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          dialog.current?.scrollTo(0, 0);
        }}
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        className="mobile-sheet"
        aria-label={title}
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as Element).closest('a, [data-done]')
          )
            e.currentTarget.close();
        }}
      >
        <div>
          <SheetGrip />
          <div className="row sheet-title">
            <h3>{title}</h3>
            <button
              className="icon-btn"
              aria-label={'Tutup ' + title.toLowerCase()}
              data-done
            >
              <X />
            </button>
          </div>
          <div className="sheet-body">{children}</div>
        </div>
      </dialog>
    </>
  );
}
