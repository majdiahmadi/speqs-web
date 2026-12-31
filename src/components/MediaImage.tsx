import type { ComponentPropsWithoutRef } from 'react';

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

export function MediaImage(props: ComponentPropsWithoutRef<'img'>) {
  return <img key={props.src} ref={showPlaceholder} {...props} />;
}
