import { useState } from 'react';
import { FAQS, PROGRAM_INFO, type FaqCategory } from '../data/speqsData';
import { matchesSearch, sanitizeSearchQuery } from '../utils/enrollment';
import { MAX_SEARCH_LENGTH } from '../utils/storage';
import { ExternalLink, Search, X } from 'lucide-react';
const names = {
  semua: 'Semua',
  pendaftaran: 'Pendaftaran dan yuran',
  kelas: 'Kelas dan nota',
  sijil: 'Sijil dan konvokesyen',
};
export function FaqSection() {
  const [filter, setFilter] = useState<'semua' | FaqCategory>('semua');
  const [query, setQuery] = useState('');
  const results = FAQS.filter(
    (q) =>
      (filter === 'semua' || filter === q.category) &&
      (!query.trim() || matchesSearch(query, q.question + ' ' + q.answer)),
  );
  function clear() {
    setQuery('');
    document.getElementById('faq-query')?.focus();
  }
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
          <div className="search faq-search">
            <Search size={18} aria-hidden="true" />
            <input
              id="faq-query"
              value={query}
              maxLength={MAX_SEARCH_LENGTH}
              aria-label="Cari soalan atau jawapan"
              placeholder="Cari soalan atau jawapan"
              onChange={(e) => setQuery(sanitizeSearchQuery(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === 'Escape') clear();
              }}
            />
            {query && (
              <button
                className="icon-btn"
                aria-label="Padam carian soalan"
                onClick={clear}
              >
                <X size={18} />
              </button>
            )}
          </div>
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
          <div role="status">
            {query.trim() || filter !== 'semua'
              ? results.length
                ? results.length + ' soalan ditemui'
                : 'Tiada soalan yang sepadan.'
              : ''}
          </div>
          {!results.length && (
            <button
              className="doc"
              onClick={() => {
                setFilter('semua');
                clear();
              }}
            >
              Set semula carian
            </button>
          )}
          {results.map((q) => (
            <details key={q.id}>
              <summary>
                {q.question}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{q.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
