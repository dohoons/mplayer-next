# @dohoons/mplayer

[![npm version](https://img.shields.io/npm/v/@dohoons/mplayer.svg)](https://www.npmjs.com/package/@dohoons/mplayer)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg)](https://www.typescriptlang.org/)
[![zero-dependency](https://img.shields.io/badge/core%20deps-0-10b981.svg)](#packages)

Modern, **zero-dependency**, skinnable HTML5 `<video>` & `<audio>` player written in TypeScript — featuring CSS Container Queries, hot-swappable skins, WebVTT subtitles/chapters/sprite thumbnails, playlists, streaming adapters (HLS/DASH), and an official React wrapper.

**[Live Playground & Docs →](https://dohoons.github.io/mplayer-next/)**

---

## Features

- **Zero-Dependency Core (~17 kB gzip)** — Wraps native `<video>` and `<audio>` with a unified API, `AbortController`-managed listeners, and clean DOM restoration on `destroy()`.
- **Modern Skin & Token System** — Built-in `basic` and `minimal` skins powered by CSS Custom Properties (`--mp-*`) and CSS Container Queries (`@container`). Hot-swap skins at runtime or author your own via `registerSkin()`.
- **WebVTT Built-in** — Styled custom subtitle overlay with multi-track switching, progress-bar chapter markers, and `xywh` sprite thumbnail seek previews.
- **Playlist & Playback Controls** — Multi-track queue, `none | one | all` repeat modes, shuffle, playback speed control, custom right-click context menu, and focus-scoped keyboard shortcuts.
- **Modern Web APIs** — Picture-in-Picture, Media Session API (OS controls & metadata), Fullscreen API with iOS/CSS fallbacks, ARIA roles/labels, and Pointer Events sliders.
- **Pluggable Streaming Adapters** — Keep the core lightweight while adding HLS (Safari native + `hls.js`) or MPEG-DASH (`dash.js`) with unified ABR quality switching.
- **React 18/19 Wrapper** — Declarative `<MPlayer />` component and `useMPlayer` hook, fully safe under React `StrictMode`.

---

## Packages

| Package | Path | Description |
| --- | --- | --- |
| [`@dohoons/mplayer`](./packages/core) | `packages/core` | Zero-dependency Vanilla TypeScript core, built-in skins (`basic`, `minimal`), and HLS/DASH adapters (ESM, CJS, UMD) |
| [`@dohoons/mplayer-react`](./packages/react) | `packages/react` | React 18/19 `<MPlayer />` component and `useMPlayer` hook |
| `mplayer-playground` | `apps/playground` | Interactive landing page, skin showcase, and API docs (Vite) |

---

## Installation

```bash
# Core only (Vanilla JS / TypeScript / any framework)
npm install @dohoons/mplayer

# With React wrapper
npm install @dohoons/mplayer @dohoons/mplayer-react
```

<details>
<summary>pnpm / yarn / bun</summary>

```bash
pnpm add @dohoons/mplayer @dohoons/mplayer-react
# or
yarn add @dohoons/mplayer @dohoons/mplayer-react
# or
bun add @dohoons/mplayer @dohoons/mplayer-react
```

</details>

---

## Quick Start

### Vanilla TypeScript / JavaScript

```html
<video id="my-video" poster="/poster.png">
  <source src="/video.mp4" type="video/mp4" />
</video>
```

```ts
import { MPlayer } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css'; // or '@dohoons/mplayer/skins/basic.css'

const player = new MPlayer('#my-video', {
  skin: 'basic', // 'basic' | 'minimal' | custom SkinDefinition
  aspectRatio: '16 / 9',
  volume: 0.8,
  subtitles: [
    { src: '/subtitles-en.vtt', srclang: 'en', label: 'English', default: true },
    { src: '/subtitles-ko.vtt', srclang: 'ko', label: 'Korean' },
  ],
  chapters: '/chapters.vtt',
  thumbnails: '/thumbnails.vtt',
});

player.on('chapterchange', ({ chapter }) => {
  console.log('Chapter:', chapter?.title);
});
```

### React (`@dohoons/mplayer-react`)

```tsx
import { useRef } from 'react';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoSection() {
  const playerRef = useRef<MPlayerHandle>(null);

  return (
    <MPlayer
      ref={playerRef}
      type="video"
      skin="minimal"
      src="/video.mp4"
      poster="/poster.png"
      aspectRatio="16 / 9"
      theme={{ accent: '#ef4444' }}
      onPlay={() => console.log('Playing')}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
  );
}
```

### Audio Player

Both `<video>` and `<audio>` share the exact same API and skins:

```ts
const audio = new MPlayer('#my-audio', {
  skin: 'basic',
  src: '/track.mp3',
  mediaSession: { title: 'Episode 01', artist: 'Podcast' },
});
```

---

## Skins & Theming

### CSS Import Options

```ts
import '@dohoons/mplayer/styles.css';        // base + basic + minimal
import '@dohoons/mplayer/skins/basic.css';   // base + basic only
import '@dohoons/mplayer/skins/minimal.css'; // base + minimal only
import '@dohoons/mplayer/skins/base.css';    // base tokens & layout only (for custom skins)
```

### CSS Variables (`--mp-*`)

Override tokens via CSS or at runtime with `player.setTheme()`:

```ts
player.setTheme({
  accent: '#06b6d4',
  'accent-glow': 'rgba(6, 182, 212, 0.35)',
  radius: '14px',
});
```

### Custom Skins (`registerSkin`)

Any skin that includes standard `data-mp-*` slot attributes gets all playback controls, ARIA states, sliders, chapter markers, hover previews, and subtitles wired automatically:

```ts
import { MPlayer, ICONS, registerSkin } from '@dohoons/mplayer';

registerSkin({
  name: 'compact',
  render({ mediaType }) {
    const root = document.createElement('div');
    root.className = `mp-root mp-is-${mediaType}`;
    root.setAttribute('tabindex', '0');
    root.innerHTML = `
      <div class="mp-media" data-mp-media></div>
      <div class="mp-controls" data-mp-controls>
        <button type="button" class="mp-btn" data-mp-play>${ICONS.play}</button>
        <div class="mp-slider" data-mp-progress>
          <div class="mp-slider-rail"><div class="mp-slider-fill" data-mp-slider-fill></div></div>
        </div>
        <span class="mp-time-current" data-mp-time-current>00:00</span>
      </div>
    `;
    return root;
  },
});

const player = new MPlayer('#video', { skin: 'compact' });
```

---

## Streaming Adapters (HLS & DASH)

The core ships zero streaming dependencies. Inject `hls.js` or `dashjs` lazily only when needed:

```ts
import { MPlayer, createHlsAdapter, createDashAdapter } from '@dohoons/mplayer';

const player = new MPlayer('#stream', {
  src: 'https://example.com/live/master.m3u8',
  adapters: [
    createHlsAdapter({ Hls: () => import('hls.js').then((m) => m.default) }),
    createDashAdapter({ dashjs: () => import('dashjs') }),
  ],
});

player.on('qualitieschange', ({ qualities }) => {
  console.log('Qualities:', qualities);
});
```

---

## Options Overview

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `skin` | `string \| SkinDefinition` | `'basic'` | Built-in skin (`'basic'`, `'minimal'`) or custom skin |
| `theme` | `Record<string, string>` | `undefined` | `--mp-*` CSS custom property overrides |
| `src` | `string \| SourceItem[]` | `undefined` | Media URL or multi-source list |
| `poster` | `string` | `undefined` | Poster image URL (video) |
| `aspectRatio` | `string` | `undefined` | CSS aspect ratio (e.g. `'16 / 9'`) |
| `flexible` | `boolean` | `false` | Fill parent container (`position: absolute; inset: 0`) |
| `volume` / `muted` | `number` / `boolean` | `1` / `false` | Initial volume (`0`–`1`) and mute state |
| `playbackRate` | `number` | `1` | Initial playback speed |
| `subtitles` | `SubtitleTrack[]` | `[]` | WebVTT subtitle tracks |
| `chapters` | `ChapterItem[] \| string` | `undefined` | Chapter array or WebVTT URL/text |
| `thumbnails` | `string \| ThumbnailResolver` | `undefined` | WebVTT `xywh` sprite URL or custom resolver |
| `playlist` | `PlaylistItem[]` | `[]` | Multi-track playlist items |
| `repeat` / `shuffle` | `'none' \| 'one' \| 'all'` / `boolean` | `'none'` / `false` | Playlist repeat & shuffle modes |
| `adapters` | `SourceAdapter[]` | `[]` | Streaming adapters (HLS, DASH, custom) |
| `contextMenu` | `boolean \| ContextMenuItem[]` | `true` | Built-in or custom right-click menu |
| `keyboard` | `boolean \| KeyboardConfig` | `true` | Focus-scoped keyboard shortcuts |
| `mediaSession` | `boolean \| MediaMetadataConfig` | `true` | Media Session API integration |

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` / `K` | Play / Pause |
| `←` / `→` | Seek `-5s` / `+5s` |
| `J` / `L` | Seek `-10s` / `+10s` |
| `↑` / `↓` | Volume `+5%` / `-5%` |
| `M` | Toggle mute |
| `F` | Toggle fullscreen |
| `P` | Toggle Picture-in-Picture |
| `C` | Toggle subtitles |
| `0` – `9` | Jump to `0%`–`90%` |

---

## Development

Requires **Node.js 20+** and **pnpm 10+**.

```bash
pnpm install        # Install workspace dependencies
pnpm dev            # Start interactive playground (http://localhost:5173)
pnpm test           # Run Vitest unit & React integration tests
pnpm typecheck      # Type-check all workspace packages
pnpm build          # Build @dohoons/mplayer, @dohoons/mplayer-react, and playground
```

---

## License

[MIT](./LICENSE) © [dohoons](https://github.com/dohoons)
