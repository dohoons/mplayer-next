# @dohoons/mplayer-react

[![npm version](https://img.shields.io/npm/v/@dohoons/mplayer-react.svg)](https://www.npmjs.com/package/@dohoons/mplayer-react)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Official React 18/19 wrapper (`<MPlayer />` component and `useMPlayer` hook) for [`@dohoons/mplayer`](https://www.npmjs.com/package/@dohoons/mplayer).

- Declarative props for skins, themes, playlists, chapters, subtitles, streaming adapters, and events
- Imperative `ref` handle (`MPlayerHandle`) for programmatic playback control
- Reactive `skin`, `theme`, `volume`, `muted`, `playbackRate`, `loop`, `repeat`, and `shuffle` updates without remounting the media element
- React `StrictMode` double-mount safe

## Install

```bash
pnpm add @dohoons/mplayer @dohoons/mplayer-react
# or
npm install @dohoons/mplayer @dohoons/mplayer-react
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
      skin="minimal"
      src="/video.mp4"
      poster="/poster.png"
      aspectRatio="16 / 9"
      theme={{ accent: '#ef4444' }}
      subtitles={[{ src: '/subs-en.vtt', srclang: 'en', label: 'English', default: true }]}
      chapters="/chapters.vtt"
      onPlay={() => console.log('Playing')}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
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
    skin: 'basic',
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
