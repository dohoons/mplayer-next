# @dohoons/mplayer

[![npm version](https://img.shields.io/npm/v/@dohoons/mplayer.svg)](https://www.npmjs.com/package/@dohoons/mplayer)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Modern, **zero-dependency**, skinnable HTML5 `<video>` & `<audio>` player written in TypeScript.

- **Lightweight & Zero-Dep** (~17 kB gzip, ESM / CJS / UMD + `.d.ts`)
- **Hot-Swappable Skins** (`basic`, `minimal`, plus `registerSkin()` custom skin API)
- **CSS Variables (`--mp-*`) & Container Queries (`@container`)**
- **WebVTT Suite**: Custom subtitle overlay, chapter markers, and `xywh` sprite thumbnail previews
- **Streaming Adapters**: `createHlsAdapter` (Safari native + `hls.js`) & `createDashAdapter` (`dash.js`)
- **Modern Web APIs**: PiP, Media Session API, Fullscreen + iOS/CSS fallbacks, ARIA, Pointer Events, Playlists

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
  skin: 'basic', // 'basic' | 'minimal' | custom SkinDefinition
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

## Stylesheets

```ts
import '@dohoons/mplayer/styles.css';        // base + basic + minimal
import '@dohoons/mplayer/skins/basic.css';   // basic skin only
import '@dohoons/mplayer/skins/minimal.css'; // minimal skin only
import '@dohoons/mplayer/skins/base.css';    // base tokens only (for custom skins)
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

Full API reference, custom skin guide, and live interactive playground:
- **Repository**: https://github.com/dohoons/mplayer-next
- **Live Demo**: https://dohoons.github.io/mplayer-next/

## License

[MIT](./LICENSE) © [dohoons](https://github.com/dohoons)
