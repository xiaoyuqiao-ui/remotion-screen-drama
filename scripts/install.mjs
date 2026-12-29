#!/usr/bin/env node
// Install only this skill's files. Leave existing installations untouched.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const source = fileURLToPath(new URL('..', import.meta.url));
const home = resolve(process.env.CODEX_HOME || join(homedir(), '.codex'));
const root = join(home, 'skills');
const target = join(root, 'remotion-screen-drama');
if (existsSync(target)) throw Error('Already installed. Existing files kept: ' + target);
mkdirSync(root, { recursive: true });
mkdirSync(target);
for (const part of [
  'SKILL.md',
  'LICENSE',
  'agents',
  'references',
  'scripts/create.mjs',
  'assets/template',
]) {
  const to = join(target, part);
  cpSync(join(source, part), to, {
    recursive: true,
    force: false,
    errorOnExist: true,
    filter: (file) => !/(^|[\\/])(node_modules|\.env(?:\..*)?|out|public|\.git)$/.test(file),
  });
}
console.log('Installed:', target);
