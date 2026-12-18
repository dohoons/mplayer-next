import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const skinsSrc = path.join(root, 'src', 'skins');
const distDir = path.join(root, 'dist');
const distSkinsDir = path.join(distDir, 'skins');

fs.mkdirSync(distSkinsDir, { recursive: true });

const baseCss = fs.readFileSync(path.join(skinsSrc, 'base.css'), 'utf8');
const basicCss = fs.readFileSync(path.join(skinsSrc, 'basic', 'basic.css'), 'utf8');
const minimalCss = fs.readFileSync(path.join(skinsSrc, 'minimal', 'minimal.css'), 'utf8');

fs.writeFileSync(path.join(distSkinsDir, 'base.css'), baseCss, 'utf8');
fs.writeFileSync(path.join(distSkinsDir, 'basic.css'), `${baseCss}\n\n${basicCss}`, 'utf8');
fs.writeFileSync(path.join(distSkinsDir, 'minimal.css'), `${baseCss}\n\n${minimalCss}`, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'styles.css'),
  `/* @dohoons/mplayer — All built-in styles (base + basic + minimal) */\n${baseCss}\n\n${basicCss}\n\n${minimalCss}`,
  'utf8',
);

console.log('Built CSS bundles in packages/core/dist/');
