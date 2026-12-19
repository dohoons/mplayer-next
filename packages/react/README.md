# @dohoons/mplayer-react

[![npm version](https://img.shields.io/npm/v/@dohoons/mplayer-react.svg)](https://www.npmjs.com/package/@dohoons/mplayer-react)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Official React 18/19 wrapper (`<MPlayer />`, `useMPlayer`, and Headless Composable Primitives `<MPlayer.Root>`) for [`@dohoons/mplayer`](https://www.npmjs.com/package/@dohoons/mplayer).

- Declarative props for `theme`, `tokens`, `classNames`, `slotProps`, playlists, chapters, subtitles, streaming adapters, and events
- Headless Composable Primitives (`<MPlayer.Root>`, `<MPlayer.Video>`, `<MPlayer.Controls>`, `<MPlayer.PlayButton>`, `<MPlayer.SeekSlider>`, etc.) for full JSX styling with Tailwind, Panda CSS, StyleX, Emotion, or MUI `styled()`
- Imperative `ref` handle (`MPlayerHandle`) for programmatic playback control
- Reactive `theme`, `tokens`, `classNames`, `slotProps`, `volume`, `muted`, `playbackRate`, `loop`, `repeat`, and `shuffle` updates without remounting the media element
- React `StrictMode` double-mount safe

## Install

```bash
npm install @dohoons/mplayer @dohoons/mplayer-react
# or
pnpm add @dohoons/mplayer @dohoons/mplayer-react
```

## `<MPlayer />` Component

```tsx
import { useRef } from 'react';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoCard() {
  const ref = useRef<MPlayerHandle>(null);

  return (
    <MPlayer
      ref={ref}
      type="video"
      theme="minimal"
      src="/video.mp4"
      poster="/poster.png"
      aspectRatio="16 / 9"
      tokens={{ accent: '#ef4444' }}
      subtitles={[{ src: '/subs-en.vtt', srclang: 'en', label: 'English', default: true }]}
      chapters="/chapters.vtt"
      onPlay={() => console.log('Playing')}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
  );
}
```

## Headless Composable Primitives (`<MPlayer.Root>`)

Build completely custom JSX controls with any React styling library (Tailwind, Panda CSS, StyleX, Emotion, MUI `styled()`):

```tsx
import { MPlayer } from '@dohoons/mplayer-react';

export function CustomVideoPlayer() {
  return (
    <MPlayer.Root src="/video.mp4" poster="/poster.png" className="relative rounded-2xl bg-black">
      <MPlayer.Video className="w-full block" />
      <MPlayer.Controls className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-black/75 p-3">
        <MPlayer.PlayButton className="px-3 py-1.5 rounded-lg bg-white text-black">
          {({ playing }) => (playing ? 'Pause' : 'Play')}
        </MPlayer.PlayButton>
        <MPlayer.SeekSlider className="flex-1 h-2 bg-white/25 rounded-full" />
        <MPlayer.Time className="text-xs font-mono text-white" />
        <MPlayer.FullscreenButton className="text-white">FS</MPlayer.FullscreenButton>
      </MPlayer.Controls>
    </MPlayer.Root>
  );
}
```

## `useMPlayer` Hook

For custom markup or direct control over a `<video>` / `<audio>` element:

```tsx
import { useMPlayer } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function CustomAudio() {
  const { mediaRef, player } = useMPlayer<HTMLAudioElement>({
    theme: 'basic',
    src: '/audio.mp3',
  });

  return (
    <div>
      <audio ref={mediaRef} />
      <button onClick={() => void player?.togglePlay()}>Toggle Play</button>
    </div>
  );
}
```

## Documentation & Demo

- **Repository**: https://github.com/dohoons/mplayer-next
- **Live Demo**: https://dohoons.github.io/mplayer-next/

## License

[MIT](./LICENSE) © [dohoons](https://github.com/dohoons)
