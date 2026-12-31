import {
  present,
  dismiss,
  panelEvents,
  gesture,
  takeSheet,
  releaseSheet,
  motionAllowed,
} from '../utils/motion';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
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
  const drag = useRef<{
    id: number;
    panel: HTMLDialogElement;
    start: number;
    track: ReturnType<typeof gesture>;
  } | null>(null);
  const mobile = useMobile();
  useEffect(() => {
    if (!mobile && drag.current) {
      releaseSheet(drag.current.panel, 0, 0);
      drag.current = null;
    }
  }, [mobile]);
  if (!mobile) return null;
  return (
    <div
      className="sheet-grip"
      aria-hidden="true"
      onPointerDown={(e) => {
        const panel = e.currentTarget.closest('dialog');
        if (!panel || !e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          panel,
          start: takeSheet(panel),
          track: gesture(e.clientX, e.clientY, e.timeStamp),
        };
      }}
      onPointerMove={(e) => {
        const current = drag.current;
        if (current?.id !== e.pointerId) return;
        const { dy } = current.track(e.clientX, e.clientY, e.timeStamp);
        if (motionAllowed())
          current.panel.style.transform =
            'translateY(' + Math.max(0, current.start + dy) + 'px)';
      }}
      onPointerUp={(e) => {
        const current = drag.current;
        if (current?.id !== e.pointerId) return;
        drag.current = null;
        const { dy, vy } = current.track(e.clientX, e.clientY, e.timeStamp);
        releaseSheet(current.panel, current.start + dy, vy);
      }}
      onLostPointerCapture={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        releaseSheet(drag.current.panel, 0, 0);
        drag.current = null;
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
          present(dialog.current);
          onOpenChange(true);
          dialog.current?.scrollTo(0, 0);
        }}
      >
        {trigger}
      </button>
      <dialog
        {...panelEvents}
        ref={dialog}
        className="mobile-sheet adaptive-sheet"
        onClose={() => onOpenChange(false)}
        aria-label={title}
        onClick={(e) => {
          const target = e.target as Element;
          if (target.closest('a')) e.currentTarget.close();
          else if (target === e.currentTarget || target.closest('[data-done]'))
            dismiss(e.currentTarget);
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
