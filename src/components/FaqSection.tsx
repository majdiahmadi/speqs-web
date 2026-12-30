import { useState } from 'react';
import { FAQS, PROGRAM_INFO, type FaqCategory } from '../data/speqsData';
import { ExternalLink } from 'lucide-react';
const names = {
  semua: 'Semua',
  pendaftaran: 'Pendaftaran dan yuran',
  kelas: 'Kelas dan nota',
  sijil: 'Sijil dan konvokesyen',
};
export function FaqSection() {
  const [filter, setFilter] = useState<'semua' | FaqCategory>('semua');
  return (
    <section id="soalan-lazim" className="block-section tint">
      <div className="wrap split">
        <div>
          <h2>Soalan lazim</h2>
          <a
            href={PROGRAM_INFO.officialLinks.faqDoc}
            target="_blank"
            rel="noreferrer"
            className="doc"
          >
            Dokumen soalan lazim <ExternalLink size={16} />
          </a>
          <div className="categories" role="group" aria-label="Kategori soalan">
            {(Object.keys(names) as (keyof typeof names)[]).map((key) => (
              <button
                key={key}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {names[key]}
              </button>
            ))}
          </div>
        </div>
        <div>
          {FAQS.map((q) => (
            <details
              key={q.id}
              hidden={filter !== 'semua' && q.category !== filter}
            >
              <summary>
                {q.question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{q.answer}</p>
              {q.category === 'sijil' && (
                <a className="doc" href="#sijil">
                  Lihat contoh sijil penyertaan
                </a>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
