import { useEffect, useState, type ComponentPropsWithoutRef } from 'react';
import { ImageOff } from 'lucide-react';

// Never delay a cached image or initiate a download for a lazy image.
function showPlaceholder(image: HTMLImageElement | null) {
  if (!image || image.complete || !matchMedia('(max-width: 760px)').matches)
    return;
  image.dataset.loading = '';
  function clear() {
    image?.removeAttribute('data-loading');
  }
  image.addEventListener('load', clear, { once: true });
  image.addEventListener('error', clear, { once: true });
  return () => {
    image.removeEventListener('load', clear);
    image.removeEventListener('error', clear);
  };
}

type Props = ComponentPropsWithoutRef<'img'> & { retry?: boolean };

export function MediaImage(props: Props) {
  return <ImageAttempt key={props.src} {...props} />;
}

function ImageAttempt({ retry, onError, ...props }: Props) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!failed) return;
    const reload = () => setFailed(false);
    window.addEventListener('online', reload);
    return () => window.removeEventListener('online', reload);
  }, [failed]);
  if (failed) {
    if (retry)
      return (
        <div className="photo-error">
          <p role="status">Foto tidak dapat dimuatkan.</p>
          <button
            type="button"
            className="btn"
            onClick={() => setFailed(false)}
          >
            Cuba lagi
          </button>
        </div>
      );
    return (
      <span
        className="media-error"
        role="img"
        aria-label={props.alt || 'Imej tidak tersedia'}
      >
        <ImageOff size={22} />
      </span>
    );
  }
  return (
    <img
      ref={showPlaceholder}
      {...props}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}
