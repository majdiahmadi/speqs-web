import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// Check the artifact that Pages will serve, including the project subpath build.
for (const page of ['index.html', 'konvokesyen/index.html']) {
  const html = readFileSync('dist/' + page, 'utf8');
  const csp = html.match(
    /<head>\s*<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i,
  );
  assert(csp, page + ' must set CSP before loading resources');
  const directives = csp[1]
    .replaceAll('&#39;', "'")
    .split(';')
    .map((value) => value.trim());
  for (const expected of [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "connect-src 'self'",
    page === 'index.html'
      ? "frame-src 'none'"
      : 'frame-src https://www.youtube-nocookie.com/embed/',
  ]) {
    assert(directives.includes(expected), page + ' missing ' + expected);
  }
  assert.doesNotMatch(csp[1], /unsafe-inline|unsafe-eval|frame-ancestors/);
  assert.match(html, /<meta name="referrer" content="no-referrer"/);
}
for (const file of readdirSync('dist', {
  recursive: true,
  withFileTypes: true,
})) {
  if (file.isDirectory()) continue;
  assert(
    file.isFile() && !file.name.startsWith('.'),
    'Unexpected file ' + file.name,
  );
  assert.doesNotMatch(
    file.name,
    /\.(?:map|pem|key|local|log|env|bak)$|^(?:speqs-fpqs\.webp|speqs-lecturers-banner\.jpg|sijil\.webp)$/i,
  );
}
console.log('Production policy and file checks passed.');
