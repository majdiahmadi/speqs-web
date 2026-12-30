// Vite supplies a trailing slash for both root and project deployments.
export function sitePath(path = '') {
  return import.meta.env.BASE_URL + path;
}
