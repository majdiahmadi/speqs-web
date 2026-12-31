import assert from 'node:assert/strict';
import { PROGRAM_INFO, FACULTY_DIRECTORY } from '../src/data/speqsData.ts';

// Only check public destinations. Never request a visitor's WhatsApp draft.
const links = PROGRAM_INFO.officialLinks;
const destinations = {
  ...links,
  faculty: FACULTY_DIRECTORY,
  programme: 'https://sites.google.com/view/speqs/',
};
const allowed = new Set([
  'docs.google.com',
  'sites.google.com',
  'fpqs.usim.edu.my',
  'www.facebook.com',
  'www.youtube.com',
]);
async function check(label, address) {
  let url = new URL(address);
  for (let hop = 0; hop <= 5; hop++) {
    if (
      url.protocol !== 'https:' ||
      !allowed.has(url.host) ||
      url.username ||
      url.password
    ) {
      if (!hop) throw new Error('Unexpected destination for ' + label);
      return 'redirected outside approved public sites';
    }
    let response;
    try {
      response = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(10000),
      });
      await response.body?.cancel();
    } catch {
      return 'network unavailable or timed out';
    }
    if (response.ok) return;
    if (response.status === 404 || response.status === 410)
      throw new Error(label + ' link returned ' + response.status);
    const next = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !next)
      return 'HTTP ' + response.status;
    url = new URL(next, url);
  }
  return 'too many redirects';
}
assert(links.syllabusDoc && links.faqDoc);
await Promise.all(
  Object.entries(destinations)
    .filter(
      ([label]) =>
        !['convocationYoutubeId', 'convocationTitle'].includes(label),
    )
    .map(async ([label, url]) => {
      const warning = await check(label, url);
      if (warning)
        console.warn(
          '::warning::Review ' + label + ' manually (' + warning + ')',
        );
      else console.log('Reachable', label);
    }),
);
