import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { sitePath } from '../utils/sitePath';

export function ShareLink({
  fragment,
  title,
  label,
}: {
  fragment: string;
  title: string;
  label: string;
}) {
  const [state, setState] = useState<'ready' | 'copied' | 'manual'>('ready');
  // Do not transfer search parameters, visitor preferences or selections.
  const url = new URL(sitePath() + '#' + fragment, location.origin).href;
  async function share() {
    setState('ready');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SPeQS · ' + title, text: title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch {
      setState('manual');
    }
  }
  return (
    <div className="share-link">
      <button
        type="button"
        className="doc"
        onClick={share}
        aria-label={label + (label.includes(title) ? '' : ' ' + title)}
      >
        <Share2 size={16} /> {label}
      </button>
      <small role="status">
        {state === 'copied'
          ? 'Pautan disalin.'
          : state === 'manual'
            ? 'Salin pautan ini.'
            : ''}
      </small>
      {state === 'manual' && (
        <input
          aria-label={'Pautan ' + title}
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
