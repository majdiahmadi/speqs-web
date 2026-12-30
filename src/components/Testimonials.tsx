import { useState } from 'react';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { TESTIMONIALS as quotes } from '../data/speqsData';
export function Testimonials() {
  const [current, setCurrent] = useState(0);
  const quote = quotes[current];
  return (
    <section id="testimoni" className="block-section stories">
      <div className="wrap">
        <div className="row">
          <h2>Suara peserta</h2>
          <div className="controls">
            <button
              className="icon-btn"
              aria-label="Testimoni sebelumnya"
              onClick={() =>
                setCurrent((current + quotes.length - 1) % quotes.length)
              }
            >
              <ArrowLeft />
            </button>
            {current + 1} / {quotes.length}
            <button
              className="icon-btn"
              aria-label="Testimoni seterusnya"
              onClick={() => setCurrent((current + 1) % quotes.length)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <figure key={current} aria-live="polite">
          <Quote size={35} />
          <blockquote>
            {quote.segments.map((seg, i) =>
              seg.arabic ? (
                <span lang="ar" dir="rtl" key={i}>
                  {seg.text}
                </span>
              ) : (
                seg.text
              ),
            )}
          </blockquote>
          <figcaption>
            {quote.intakeLabel} · {quote.packageBadge}
            <small>{quote.sourceLabel}</small>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
