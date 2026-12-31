// Vite supplies a trailing slash for both root and project deployments.
export function sitePath(path = '') {
  return import.meta.env.BASE_URL + path;
}

// Printed material must point to the public programme even from a local preview.
export const publicSite = 'https://majdiahmadi.github.io/speqs-web/';
