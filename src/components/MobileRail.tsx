import {
  Children,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMobile } from './MobileSheet';

// All slides share a width, including when text wraps or images load late.
function stride(track: HTMLElement) {
  const [first, second] = track.children;
  return (
    second.getBoundingClientRect().left - first.getBoundingClientRect().left
  );
}

export function MobileRail({
  children,
  className,
  label,
  list,
  initial = 0,
  onChange,
}: {
  children: ReactNode;
  className?: string;
  label: string;
  list?: boolean;
  initial?: number;
  onChange?: (index: number) => void;
}) {
  const mobile = useMobile();
  const track = useRef<HTMLDivElement & HTMLUListElement>(null);
  const [position, setPosition] = useState(initial);
  const count = Children.count(children);
  const Tag = list ? 'ul' : 'div';
  useLayoutEffect(() => {
    const node = track.current;
    if (!mobile || !node || count <= 1) return;
    setPosition(initial);
    const left = initial * stride(node);
    if (Math.abs(node.scrollLeft - left) > 2)
      node.scrollTo({ left, behavior: 'instant' });
  }, [mobile, count, initial]);
  if (!mobile || count <= 1)
    return className ? (
      <Tag className={className}>{children}</Tag>
    ) : (
      <>{children}</>
    );

  function move(by: number) {
    const node = track.current;
    if (node) node.scrollTo({ left: (position + by) * stride(node) });
  }
  return (
    <>
      <Tag
        ref={track}
        tabIndex={onChange ? 0 : undefined}
        aria-label={label}
        role={list ? undefined : 'group'}
        className={'mobile-rail ' + (className ?? '')}
        onScroll={(e) => {
          const node = e.currentTarget;
          const step = stride(node);
          if (step <= 0) return;
          const index = Math.min(
            count - 1,
            Math.max(0, Math.round(node.scrollLeft / step)),
          );
          if (
            index !== position &&
            (!onChange || Math.abs(node.scrollLeft - index * step) <= 2)
          ) {
            setPosition(index);
            onChange?.(index);
          }
        }}
      >
        {children}
      </Tag>
      {!onChange && (
        <div className="rail-controls">
          <button
            type="button"
            className="icon-btn"
            disabled={position === 0}
            aria-label={label + ' sebelumnya'}
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {position + 1} / {count}
          </span>
          <button
            type="button"
            className="icon-btn"
            disabled={position === count - 1}
            aria-label={label + ' seterusnya'}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </>
  );
}
