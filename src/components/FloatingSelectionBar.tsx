import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleHelp,
  House,
  Wallet,
  TriangleAlert,
} from 'lucide-react';
import { Sheet, useSheetLayout } from './MobileSheet';
import type { PackageId } from '../data/speqsData';
import {
  calculateFeeSummary,
  overlapAdvice,
  type FeeSummary,
} from '../utils/enrollment';

const tabs = [
  ['atas', 'Utama', House],
  ['pakej-topik', 'Pakej', BookOpen],
  ['jadual', 'Jadual', CalendarDays],
  ['yuran-daftar', 'Yuran', Wallet],
  ['soalan-lazim', 'FAQ', CircleHelp],
] as const;

function Review({
  summary,
  recorded,
  onOpenChange,
}: {
  summary: FeeSummary;
  recorded: PackageId[];
  onOpenChange: (open: boolean) => void;
}) {
  const total = 'RM' + summary.estimatedTotal?.toLocaleString('en-MY');
  return (
    <Sheet
      onOpenChange={onOpenChange}
      title="Pilihan anda"
      className="review-trigger"
      trigger={
        <>
          <strong className="fee-value" key={total}>
            {total}
          </strong>
          Semak pilihan
        </>
      }
    >
      <ul className="review-list">
        {summary.selectedPackages.map((p) => (
          <li className="row" key={p.id}>
            <div>
              <strong>{p.label}</strong>
              <small>
                {p.day} · {recorded.includes(p.id) ? 'Rakaman' : 'Langsung'}
              </small>
            </div>
            RM{summary.unitPrice}
          </li>
        ))}
      </ul>
      {summary.hasSameDayOverlap && (
        <p className="warning">
          <TriangleAlert size={19} />
          {overlapAdvice(summary, recorded)} Sahkan waktu dengan urus setia.
        </p>
      )}
      <div className="row review-total">
        <strong>Jumlah yuran</strong>
        <strong className="fee-value" key={total}>
          {total}
        </strong>
      </div>
      <small>Termasuk yuran pendaftaran.</small>
      <a className="doc" href="#jadual">
        Ubah jadual pilihan
      </a>
      <a className="btn" href="#pilihan">
        Semak pendaftaran <ArrowRight size={18} />
      </a>
    </Sheet>
  );
}

function PhoneNav({
  review,
  recorded,
  onOpenChange,
}: {
  review: FeeSummary | null;
  recorded: PackageId[];
  onOpenChange: (open: boolean) => void;
}) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main > section'),
    );
    const schedule = document.querySelector('.study-nav a[href="#jadual"]');
    function update() {
      const id = sections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= 125 && rect.bottom > 125;
      })?.id;
      setActive(
        id === 'pakej-topik' && schedule?.hasAttribute('aria-current')
          ? 'jadual'
          : (id ?? ''),
      );
    }
    const observer = new MutationObserver(update);
    if (schedule)
      observer.observe(schedule, { attributeFilter: ['aria-current'] });
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return (
    <div className="phone-nav" role="navigation" aria-label="Pintasan program">
      {tabs.map(([id, label, Icon]) =>
        id === 'yuran-daftar' && review ? (
          <Review
            key={id}
            summary={review}
            recorded={recorded}
            onOpenChange={onOpenChange}
          />
        ) : (
          <a
            key={id}
            href={'#' + id}
            aria-current={active === id ? 'location' : undefined}
          >
            <Icon size={21} aria-hidden="true" />
            {label}
          </a>
        ),
      )}
    </div>
  );
}

export function FloatingSelectionBar({
  selectedPackageIds: ids,
  recordedIds,
  isVisible,
}: {
  selectedPackageIds: PackageId[];
  recordedIds: PackageId[];
  isVisible: boolean;
}) {
  const { showSheet, open, setOpen } = useSheetLayout();
  useEffect(() => {
    // A remembered plan may be cleared in another tab while it is open.
    if (!ids.length) setOpen(false);
  }, [ids.length, setOpen]);
  if (showSheet)
    return (
      <PhoneNav
        review={
          ids.length && (isVisible || open) ? calculateFeeSummary(ids) : null
        }
        onOpenChange={setOpen}
        recorded={recordedIds}
      />
    );
  if (!ids.length || !isVisible) return null;
  const summary = calculateFeeSummary(ids);
  return (
    <aside className="float" aria-label="Ringkasan pilihan">
      <div className="wrap row">
        <div>
          <strong className="fee-value" key={summary.estimatedTotal}>
            RM{summary.estimatedTotal?.toLocaleString('en-MY')}
          </strong>
          <small>
            Pakej {ids.join(', ')}
            {summary.hasSameDayOverlap && ' · Semak jadual'}
          </small>
        </div>
        <a className="btn" href="#pilihan">
          Semak pilihan
        </a>
      </div>
    </aside>
  );
}
