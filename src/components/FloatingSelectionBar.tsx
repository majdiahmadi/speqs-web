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
  return (
    <aside className="float" aria-label="Ringkasan pilihan">
      <div className="wrap row">
        <div>
          <strong>Pakej {ids.join(', ')}</strong>
          {calculateFeeSummary(ids).hasSameDayOverlap && (
            <small>Kelas pada hari yang sama</small>
          )}
        </div>
        <a className="btn" href="#pilihan">
          Semak pilihan
        </a>
      </div>
    </aside>
  );
}
