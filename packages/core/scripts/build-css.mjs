import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const themesSrc = path.join(root, 'src', 'themes');
const distDir = path.join(root, 'dist');
const distThemesDir = path.join(distDir, 'themes');

fs.mkdirSync(distThemesDir, { recursive: true });

const baseCss = fs.readFileSync(path.join(themesSrc, 'base.css'), 'utf8');
const basicCss = fs.readFileSync(path.join(themesSrc, 'basic', 'basic.css'), 'utf8');
const minimalCss = fs.readFileSync(path.join(themesSrc, 'minimal', 'minimal.css'), 'utf8');

fs.writeFileSync(path.join(distThemesDir, 'base.css'), baseCss, 'utf8');
fs.writeFileSync(path.join(distThemesDir, 'basic.css'), `${baseCss}\n\n${basicCss}`, 'utf8');
fs.writeFileSync(path.join(distThemesDir, 'minimal.css'), `${baseCss}\n\n${minimalCss}`, 'utf8');
fs.writeFileSync(
  path.join(distDir, 'styles.css'),
  `/* @dohoons/mplayer — All built-in themes (base + basic + minimal, @layer mplayer) */\n${baseCss}\n\n${basicCss}\n\n${minimalCss}`,
  'utf8',
);

console.log('Built @layer mplayer CSS bundles in packages/core/dist/');
