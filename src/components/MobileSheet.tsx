import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { X } from 'lucide-react';

const phone = window.matchMedia('screen and (max-width: 760px)');
function subscribe(notify: () => void) {
  phone.addEventListener('change', notify);
  return () => phone.removeEventListener('change', notify);
}
export function useMobile() {
  return useSyncExternalStore(subscribe, () => phone.matches);
}

// Keep the native dialog mounted across a breakpoint until the visitor closes it.
export function useSheetLayout() {
  const mobile = useMobile();
  const [open, setOpen] = useState(false);
  return { showSheet: mobile || open, open, setOpen };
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
        const dialog = e.currentTarget.closest('dialog');
        dialog?.classList.add('dragging');
        dialog?.style.setProperty('--drag', distance + 'px');
      }}
      onPointerUp={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        const dialog = e.currentTarget.closest('dialog');
        if (e.clientY - drag.current.y >= 72) {
          dialog?.style.removeProperty('--drag');
          dialog?.classList.remove('dragging');
          dialog?.close();
        }
      }}
      onLostPointerCapture={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        const dialog = e.currentTarget.closest('dialog');
        dialog?.classList.remove('dragging');
        dialog?.style.removeProperty('--drag');
      }}
    />
  );
}

export function Sheet({
  title,
  trigger,
  children,
  className,
  onOpenChange,
}: {
  title: string;
  trigger: ReactNode;
  children: ReactNode;
  className: string;
  onOpenChange: (open: boolean) => void;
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
          onOpenChange(true);
          dialog.current?.scrollTo(0, 0);
        }}
      >
        {trigger}
      </button>
      <dialog
        ref={dialog}
        className="mobile-sheet adaptive-sheet"
        onClose={() => onOpenChange(false)}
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
