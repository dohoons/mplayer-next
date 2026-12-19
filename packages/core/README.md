# @dohoons/mplayer

[![npm version](https://img.shields.io/npm/v/@dohoons/mplayer.svg)](https://www.npmjs.com/package/@dohoons/mplayer)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

A **lightweight, customizable web media player** for HTML5 `<video>` and `<audio>` written in TypeScript with zero runtime dependencies.

- **Lightweight & Zero-Dep** (~19 kB gzip, ESM / CJS / UMD + `.d.ts`)
- **Modern Theme System**: Built-in `basic`, `minimal`, and `none` (headless) themes + `defineTheme()` for portable custom & community themes
- **Universal CSS Integration**: `@layer mplayer` isolation, `--mp-*` design `tokens`, `classNames`, `slotProps`, and semantic `data-*` state attributes (works cleanly with Tailwind, Panda CSS, StyleX, Emotion, MUI, CSS Modules, and plain CSS)
- **WebVTT Suite**: Custom subtitle overlay, chapter markers, and `xywh` sprite thumbnail previews
- **Streaming Adapters**: `createHlsAdapter` (Safari native + `hls.js`) & `createDashAdapter` (`dash.js`)
- **Modern Web APIs**: PiP, Media Session API, Fullscreen + iOS/CSS fallbacks, ARIA, CSS Container Queries (`@container`), Pointer Events, Playlists

> Looking for React? See [`@dohoons/mplayer-react`](https://www.npmjs.com/package/@dohoons/mplayer-react).

## Install

```bash
npm install @dohoons/mplayer
# or
pnpm add @dohoons/mplayer
```

## Quick Start

```ts
import { MPlayer } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#my-video', {
  theme: 'basic', // 'basic' | 'minimal' | 'none' | ThemeDefinition
  tokens: { accent: '#0284c7', radius: '16px' },
  aspectRatio: '16 / 9',
  subtitles: [
    { src: '/subtitles-en.vtt', srclang: 'en', label: 'English', default: true },
  ],
  chapters: '/chapters.vtt',
  thumbnails: '/thumbnails.vtt',
});

player.on('play', () => console.log('Playing'));
player.on('chapterchange', ({ chapter }) => console.log(chapter?.title));
```

## Custom & Shareable Themes (`defineTheme`)

```ts
import { MPlayer, defineTheme } from '@dohoons/mplayer';

const oceanTheme = defineTheme({
  name: 'ocean-glass',
  extends: 'minimal',
  tokens: { accent: '#0284c7', radius: '18px' },
  classNames: {
    controls: 'backdrop-blur-xl bg-slate-950/75',
  },
});

const player = new MPlayer('#my-video', { theme: oceanTheme });
```

## Stylesheets (`@layer mplayer`)

```ts
import '@dohoons/mplayer/styles.css';         // base + basic + minimal
import '@dohoons/mplayer/themes/basic.css';   // basic theme only
import '@dohoons/mplayer/themes/minimal.css'; // minimal theme only
import '@dohoons/mplayer/themes/base.css';    // minimal layout & isolation only
```

## Streaming Adapters

```ts
import { MPlayer, createHlsAdapter, createDashAdapter } from '@dohoons/mplayer';

const player = new MPlayer('#stream', {
  src: 'https://example.com/live/master.m3u8',
  adapters: [
    createHlsAdapter({ Hls: () => import('hls.js').then((m) => m.default) }),
    createDashAdapter({ dashjs: () => import('dashjs') }),
  ],
});
```

## Documentation & Demo

Full API reference, custom theme guide, and live interactive playground:
- **Repository**: https://github.com/dohoons/mplayer-next
- **Live Demo**: https://dohoons.github.io/mplayer-next/

## License

[MIT](./LICENSE) © [dohoons](https://github.com/dohoons)
