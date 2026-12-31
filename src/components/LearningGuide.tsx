import { useState } from 'react';
import { ArrowUpRight, Route } from 'lucide-react';
import { learningGoals, routes } from '../data/learning';
import { PACKAGES, type PackageId } from '../data/speqsData';

const subjects = new Map(
  PACKAGES.flatMap((pkg) =>
    pkg.subjects.map(
      (s, index) => [s.id, { pkg, index, title: s.title }] as const,
    ),
  ),
);

export function LearningGuide({
  openSubject,
}: {
  openSubject: (id: PackageId, index: number) => void;
}) {
  const [choice, setChoice] = useState(0);
  const route = routes[choice];
  return (
    <details className="learning-guide">
      <summary>
        <Route size={19} aria-hidden="true" />
        Laluan belajar mengikut minat<span aria-hidden="true">+</span>
      </summary>
      <div className="route-body">
        <div>
          <label htmlFor="learning-area">Bidang pilihan</label>
          <select
            id="learning-area"
            value={choice}
            onChange={(event) => setChoice(Number(event.target.value))}
          >
            {routes.map((r, i) => (
              <option key={r.name} value={i}>
                {r.name}
              </option>
            ))}
          </select>
          <p aria-live="polite">{route.guide}</p>
          <small>
            Urutan ini sekadar cadangan. Anda boleh memilih satu pakej sahaja.
            Pendaftaran dibuat mengikut pakej.
          </small>
        </div>
        <ol>
          {route.ids.map((id) => {
            const { pkg, index, title } = subjects.get(id)!;
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => openSubject(pkg.id, index)}
                >
                  <small>
                    {pkg.label} · {pkg.day}
                  </small>
                  <strong>
                    {title} <ArrowUpRight size={16} aria-hidden="true" />
                  </strong>
                  <span>{learningGoals[id]}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </details>
  );
}
