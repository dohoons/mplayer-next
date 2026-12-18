# @dohoons/mplayer-react

React 18/19 component (`<MPlayer />`) and hook (`useMPlayer`) wrapper for [`@dohoons/mplayer`](https://www.npmjs.com/package/@dohoons/mplayer).

## Install

```bash
pnpm add @dohoons/mplayer @dohoons/mplayer-react
```

## Usage

```tsx
import { MPlayer } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoPlayer() {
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

## License

MIT © [dohoons](https://github.com/dohoons)
