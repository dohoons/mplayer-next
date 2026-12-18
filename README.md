# @dohoons/mplayer

Modern, zero-dependency, skinnable HTML5 Video & Audio Player written in TypeScript.

## Packages

| Package | Description |
| --- | --- |
| `@dohoons/mplayer` (`packages/core`) | Zero-dependency Vanilla TypeScript core, built-in `basic` & `minimal` skins, WebVTT subtitles/chapters/thumbnails, playlist, ARIA, PiP, Media Session, HLS/DASH adapters |
| `@dohoons/mplayer-react` (`packages/react`) | React 18/19 `<MPlayer />` component and `useMPlayer` hook |
| `apps/playground` | Interactive Vite demo & skin showcase |

## Quick Start

```bash
pnpm install
pnpm dev        # Run interactive playground
pnpm test       # Run Vitest unit & React integration tests
pnpm typecheck  # Type-check all workspaces
pnpm build      # Build core, react, and playground
```

## Vanilla Usage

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

## React Usage

```tsx
import { MPlayer } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoCard() {
  return (
    <MPlayer
      type="video"
      skin="minimal"
      src="/video.mp4"
      poster="/poster.png"
      aspectRatio="16 / 9"
    />
  );
}
```
