import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const directory = resolve(process.argv[2] || join(homedir(), 'SPeQS-backups'));
const branch = git('symbolic-ref', '--short', 'HEAD');
const commit = git('rev-parse', 'HEAD');
const path = join(
  directory,
  'speqs-' + commit.slice(0, 12) + '-' + Date.now() + '.bundle',
);
mkdirSync(directory, { recursive: true });
git('bundle', 'create', path, 'refs/heads/' + branch);
git('bundle', 'verify', path);
if (!git('bundle', 'list-heads', path).startsWith(commit + ' '))
  throw new Error('The branch changed during backup. Run again.');
console.log('Verified committed history and media at', path);
if (git('status', '--porcelain'))
  console.warn('Uncommitted files are excluded. Run again after committing.');
