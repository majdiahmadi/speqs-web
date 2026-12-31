import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

// These are the five public copies reviewed for redactions. A replacement
// needs a fresh visual review, even when its filename is unchanged.
const feedback = {
  'perkongsian-peserta.webp':
    'cb3cc2077e3a4ce403e55091379df57292621321def90e7cfd0db8e3bf7eab7d',
  'speqs-2025-abcd.png':
    'a16c5f7dc47e88d932293f50ba0b8591c5c2f87899243c004760b5e0eff7c2a8',
  'speqs-2025-b-pensyarah.png':
    '077f18c471462414ba077caf7d19dfe058862cf00d7542bc4ad33f6a51755051',
  'speqs-2025-b-rakaman.png':
    'f7580efc9f23c8dbf935f783d6edad0a89fc0436303c1c9b052dbb16a9b5bf14',
  'speqs-2025-d.png':
    'd8da55000927de81616ce876a43d74088e16b59217ff2be13491619c05dcf6f2',
};
for (const [name, hash] of Object.entries(feedback)) {
  const file = readFileSync(join('dist/images', name));
  assert.equal(
    createHash('sha256').update(file).digest('hex'),
    hash,
    'Review participant privacy before changing ' + name,
  );
}
const approved = new Set([
  'index.html',
  'konvokesyen/index.html',
  'theme.js',
  'font.css',
  'OFL.txt',
  '_headers',
  'bricolage.woff2',
  'figtree.woff2',
  'images/logo-usim.png',
  'images/speqs-share.jpg',
  'images/anyaman.svg',
  'images/pengajian.webp',
  'images/pensyarah.webp',
  'konvo/sorotan-2026.mp4',
  'konvo/sorotan.vtt',
  ...Object.keys(feedback).map((name) => 'images/' + name),
]);
const buildAsset = /^assets\/[\w-]+\.(?:js|css|woff2)$/;
const ceremonyPhoto =
  /^konvo\/(?:fpqs|pagi|petang|montaj)-\d+(?:-sm)?\.(?:jpg|webp)$/;
// Supplemental checks for common credentials in compiled, publicly served text.
const credential =
  /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----|\b(?:github_pat_[\w]{40,}|gh[pousr]_\w{30,}|AKIA[A-Z0-9]{16}|sk_live_\w{16,}|AIza[\w-]{35})\b/;

// Check the artifact that Pages will serve, including the project subpath build.
for (const page of ['index.html', 'konvokesyen/index.html']) {
  const html = readFileSync('dist/' + page, 'utf8');
  const publicSite = 'https://majdiahmadi.github.io/speqs-web/';
  const canonical = publicSite + page.replace('index.html', '');
  assert(html.includes('rel="canonical" href="' + canonical + '"'));
  assert(html.includes('property="og:url" content="' + canonical + '"'));
  assert(
    html.includes(
      'property="og:image" content="' + publicSite + 'images/speqs-share.jpg"',
    ),
  );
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
  const path = join(file.parentPath, file.name);
  const name = relative('dist', path).split(sep).join('/');
  assert(
    approved.has(name) || buildAsset.test(name) || ceremonyPhoto.test(name),
    'Unexpected publication file ' + name,
  );
  if (!/\.(?:woff2|mp4|png|jpg|webp)$/.test(name)) {
    // Never echo the value into CI logs.
    assert(
      !credential.test(readFileSync(path, 'utf8')),
      'Possible credential in ' + name,
    );
  }
}
console.log('Production policy and file checks passed.');
