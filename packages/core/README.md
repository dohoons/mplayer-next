# @dohoons/mplayer

Modern, zero-dependency, skinnable HTML5 Video & Audio Player written in TypeScript.

## Install

```bash
pnpm add @dohoons/mplayer
```

## Usage

```ts
import { MPlayer, createHlsAdapter } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#my-video', {
  skin: 'basic', // 'basic' | 'minimal' | custom SkinDefinition
  aspectRatio: '16 / 9',
  subtitles: [{ src: '/subs-ko.vtt', srclang: 'ko', label: '한국어', default: true }],
  chapters: '/chapters.vtt',
  thumbnails: '/thumbnails.vtt',
  adapters: [createHlsAdapter({ Hls: () => import('hls.js').then((m) => m.default) })],
});
```

## License

MIT © [dohoons](https://github.com/dohoons)
