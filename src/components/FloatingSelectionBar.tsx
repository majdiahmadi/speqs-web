import type { PackageId } from '../data/speqsData';
import { calculateFeeSummary } from '../utils/enrollment';
export function FloatingSelectionBar({
  selectedPackageIds: ids,
  isVisible,
}: {
  selectedPackageIds: PackageId[];
  isVisible: boolean;
}) {
  if (!ids.length || !isVisible) return null;
  const summary = calculateFeeSummary(ids);
  return (
    <aside className="float" aria-label="Ringkasan pilihan">
      <div className="wrap row">
        <div>
          <strong>RM{summary.estimatedTotal?.toLocaleString('en-MY')}</strong>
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
