import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const remoteUrl = execFileSync('git', ['remote', 'get-url', 'origin'], {
  cwd: rootDir,
  encoding: 'utf8',
}).trim();

const userName =
  execFileSync('git', ['config', 'user.name'], { cwd: rootDir, encoding: 'utf8' }).trim() ||
  'charlie1552818';
const userEmail =
  execFileSync('git', ['config', 'user.email'], { cwd: rootDir, encoding: 'utf8' }).trim() ||
  'charlie1552818@users.noreply.github.com';

const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'research-studio-pages-'));
try {
  fs.cpSync(distDir, stageDir, { recursive: true });
  const runGit = (args) =>
    execFileSync('git', args, { cwd: stageDir, stdio: 'inherit' });

  runGit(['init', '-b', 'gh-pages']);
  runGit(['config', 'core.quotepath', 'false']);
  runGit(['config', 'user.name', userName]);
  runGit(['config', 'user.email', userEmail]);
  runGit(['add', '-A']);
  runGit(['commit', '-m', `Deploy Research Studio (${new Date().toISOString().slice(0, 10)})`]);
  runGit(['remote', 'add', 'origin', remoteUrl]);
  runGit(['push', '-f', 'origin', 'gh-pages']);
  console.log('Successfully deployed dist/ to gh-pages.');
} finally {
  fs.rmSync(stageDir, { recursive: true, force: true });
}
