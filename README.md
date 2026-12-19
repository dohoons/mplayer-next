# @dohoons/mplayer

[![npm version](https://img.shields.io/npm/v/@dohoons/mplayer.svg)](https://www.npmjs.com/package/@dohoons/mplayer)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg)](https://www.typescriptlang.org/)
[![zero-dependency](https://img.shields.io/badge/core%20deps-0-10b981.svg)](#packages)

A **lightweight, customizable web media player** for HTML5 `<video>` and `<audio>` written in TypeScript — featuring zero core dependencies, `@layer mplayer` CSS isolation, shareable themes (`defineTheme`), universal styling hooks (`tokens`, `classNames`, `slotProps`, `data-*` states) for Tailwind / Panda CSS / StyleX / Emotion / MUI, headless React primitives (`<MPlayer.Root>`), WebVTT subtitles/chapters/sprite thumbnails, playlists, and pluggable HLS/DASH adapters.

**[Live Playground & Docs →](https://dohoons.github.io/mplayer-next/)**

---

## Features

- **Zero-Dependency Core (~19 kB gzip)** — Wraps native `<video>` and `<audio>` with a unified API, `AbortController`-managed listeners, and clean DOM restoration on `destroy()`.
- **Modern Theme Architecture (`defineTheme`)** — Built-in `basic`, `minimal`, and `none` (headless) themes. Author custom themes or import community themes directly (`theme={oceanTheme}`) with optional inheritance (`extends: 'basic' | 'minimal' | 'none'`).
- **Works with Any CSS System** — Built-in CSS lives in `@layer mplayer` with inbound reset/isolation so host global styles never break the player, while Tailwind, Panda CSS, StyleX (`slotProps`), Emotion, MUI, CSS Modules, or plain CSS override cleanly without `!important`.
- **Headless React Primitives (`<MPlayer.Root>`)** — Compose your own JSX controls (`<MPlayer.Controls>`, `<MPlayer.PlayButton>`, `<MPlayer.SeekSlider>`, etc.) styled with `styled()`, Tailwind, or StyleX while keeping full keyboard, ARIA, pointer slider, and media wiring.
- **WebVTT Built-in** — Styled custom subtitle overlay with multi-track switching, progress-bar chapter markers, and `xywh` sprite thumbnail seek previews.
- **Playlist & Playback Controls** — Multi-track queue, `none | one | all` repeat modes, shuffle, playback speed control, custom right-click context menu, and focus-scoped keyboard shortcuts.
- **Modern Web APIs** — Picture-in-Picture, Media Session API (OS controls & metadata), Fullscreen API with iOS/CSS fallbacks, ARIA roles/labels, CSS Container Queries (`@container`), and Pointer Events sliders.
- **Pluggable Streaming Adapters** — Keep the core lightweight while adding HLS (Safari native + `hls.js`) or MPEG-DASH (`dash.js`) with unified ABR quality switching.

---

## Packages

| Package | Path | Description |
| --- | --- | --- |
| [`@dohoons/mplayer`](./packages/core) | `packages/core` | Zero-dependency Vanilla TypeScript core, built-in themes (`basic`, `minimal`, `none`), `defineTheme()`, and HLS/DASH adapters (ESM, CJS, UMD) |
| [`@dohoons/mplayer-react`](./packages/react) | `packages/react` | React 18/19 `<MPlayer />` component, `useMPlayer` hook, and Headless Composable Primitives (`<MPlayer.Root>`) |
| `mplayer-playground` | `apps/playground` | Interactive landing page, theme showcase, and API docs (Vite) |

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
import '@dohoons/mplayer/styles.css'; // wrapped in @layer mplayer

const player = new MPlayer('#my-video', {
  theme: 'basic', // 'basic' | 'minimal' | 'none' | ThemeDefinition
  tokens: { accent: '#0284c7', radius: '16px' },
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
      theme="minimal"
      src="/video.mp4"
      poster="/poster.png"
      aspectRatio="16 / 9"
      tokens={{ accent: '#ef4444' }}
      onPlay={() => console.log('Playing')}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
  );
}
```

### Audio Player

Both `<video>` and `<audio>` share the exact same API and themes:

```ts
const audio = new MPlayer('#my-audio', {
  theme: 'basic',
  src: '/track.mp3',
  mediaSession: { title: 'Episode 01', artist: 'Podcast' },
});
```

---

## Themes & Styling Architecture

### 1. CSS Import Options (`@layer mplayer`)

All built-in CSS is wrapped in `@layer mplayer` with inbound style isolation, so host global resets never break built-in controls and user utility/component styles override cleanly without `!important`:

```ts
import '@dohoons/mplayer/styles.css';          // base + basic + minimal
import '@dohoons/mplayer/themes/basic.css';    // base + basic only
import '@dohoons/mplayer/themes/minimal.css';  // base + minimal only
import '@dohoons/mplayer/themes/base.css';     // minimal layout/isolation only (for custom themes)
// Or import NO CSS at all with theme: 'none'
```

### 2. Shareable Custom Themes (`defineTheme`)

Create portable themes as plain TypeScript objects — either extending a built-in theme with zero HTML, or rendering custom DOM — and share or publish them as packages:

```ts
import { MPlayer, defineTheme } from '@dohoons/mplayer';

export const oceanTheme = defineTheme({
  name: 'ocean-glass',
  extends: 'minimal',
  tokens: {
    accent: '#0284c7',
    'accent-glow': 'rgba(2, 132, 199, 0.35)',
    radius: '18px',
  },
  classNames: {
    controls: 'backdrop-blur-xl bg-slate-950/75 rounded-2xl',
    playButton: 'hover:scale-105 transition-transform',
  },
});

const player = new MPlayer('#my-video', { theme: oceanTheme });
```

### 3. Tailwind / Panda / StyleX / Emotion / MUI Integration

Use `theme: 'none'` (headless markup, zero theme CSS) with `classNames` or `slotProps`, targeting semantic `data-*` state attributes (`data-playing`, `data-paused`, `data-muted`, `data-buffering`, `data-fullscreen`, `data-active`, `data-size="compact|medium|wide"`):

```tsx
// Tailwind / Panda CSS / CSS Modules / Emotion css()
<MPlayer
  theme="none"
  src="/video.mp4"
  classNames={{
    root: 'group relative overflow-hidden rounded-2xl bg-black',
    controls: 'absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-black/75 p-3 backdrop-blur',
    playButton: 'size-9 rounded-full bg-white text-black group-data-[playing]:bg-sky-500',
  }}
/>

// StyleX (pass { className, style } via slotProps)
<MPlayer
  theme="none"
  src="/video.mp4"
  slotProps={{
    root: stylex.props(styles.root),
    controls: stylex.props(styles.controls),
    playButton: stylex.props(styles.playButton),
  }}
/>
```

### 4. Headless React Primitives (`<MPlayer.Root>`)

For full JSX control (ideal for MUI `styled()`, Emotion, Tailwind, or StyleX):

```tsx
import { MPlayer } from '@dohoons/mplayer-react';

export function CustomPlayer() {
  return (
    <MPlayer.Root src="/video.mp4" poster="/poster.png" className="relative rounded-2xl bg-black">
      <MPlayer.Video className="w-full block" />
      <MPlayer.Controls className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-black/70 p-3">
        <MPlayer.PlayButton className="px-3 py-1.5 rounded-lg bg-white text-black">
          {({ playing }) => (playing ? 'Pause' : 'Play')}
        </MPlayer.PlayButton>
        <MPlayer.SeekSlider className="flex-1 h-2 bg-white/25 rounded-full" />
        <MPlayer.Time className="text-xs font-mono text-white" />
        <MPlayer.FullscreenButton className="text-white">Fullscreen</MPlayer.FullscreenButton>
      </MPlayer.Controls>
    </MPlayer.Root>
  );
}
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
| `theme` | `'basic' \| 'minimal' \| 'none' \| string \| ThemeDefinition` | `'basic'` | Built-in theme, headless `'none'`, registered name, or `defineTheme()` object |
| `tokens` | `Record<string, string>` | `undefined` | `--mp-*` CSS custom property overrides |
| `classNames` | `Partial<Record<MPlayerSlot, string>>` | `undefined` | Custom CSS classes per semantic slot (Tailwind, Panda, CSS Modules, Emotion) |
| `slotProps` | `Partial<Record<MPlayerSlot, { className?, style? }>>` | `undefined` | Custom `{ className, style }` per slot (StyleX `stylex.props()`, MUI, inline styles) |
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
