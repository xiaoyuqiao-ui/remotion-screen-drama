#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, relative, resolve, sep, isAbsolute } from 'node:path';

const path = process.argv[2];
if (!path || process.argv.length !== 3) {
  console.error('Usage: node scripts/create.mjs <new-directory>');
  process.exit(2);
}

const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const dest = resolve(path);
if (existsSync(dest)) throw new Error('Choose a new directory. Refusing to overwrite ' + dest);
let ancestor = dirname(dest);
while (!existsSync(ancestor)) ancestor = dirname(ancestor);
const distance = relative(root, resolve(realpathSync(ancestor), relative(ancestor, dest)));
if (!(distance === '..' || distance.startsWith('..' + sep) || isAbsolute(distance)))
  throw new Error('Create the project outside the installed skill.');
mkdirSync(dirname(dest), { recursive: true });
mkdirSync(dest);
const source = resolve(root, 'assets/template');
for (const item of ['package.json', 'package-lock.json', 'story.json', 'src', 'tools']) {
  cpSync(resolve(source, item), resolve(dest, item), { recursive: true, force: false, errorOnExist: true });
}
mkdirSync(resolve(dest, 'public'));
console.log('Created ' + dest + '\nRun npm ci, npm test and npm run film inside this directory.');
