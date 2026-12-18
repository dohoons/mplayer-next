export interface FeatureItem {
  tag: string;
  title: string;
  description: string;
}

export interface CodeExample {
  id: string;
  label: string;
  filename: string;
  code: string;
}

export interface ApiRow {
  name: string;
  type: string;
  defaultOrSignature: string;
  description: string;
}

export const HERO_STATS = [
  { value: '0', label: 'Runtime Deps' },
  { value: '17 kB', label: 'Core Gzip' },
  { value: 'ESM · CJS · UMD', label: 'Module Targets' },
  { value: 'React 18/19', label: 'Official Wrapper' },
  { value: 'ARIA + @container', label: 'Accessible & Responsive' },
];

export const FEATURES: FeatureItem[] = [
  {
    tag: 'CORE',
    title: 'Zero-Dependency & Clean Teardown',
    description:
      'Wraps native <video> and <audio> with a unified API. Every listener is managed via AbortController and ResizeObserver so destroy() restores the original DOM with zero leaks.',
  },
  {
    tag: 'SKINS',
    title: 'Hot-Swappable Skins & Design Tokens',
    description:
      'Static ESM/CSS architecture with zero runtime <script> injection. Customize --mp-* tokens or hot-swap built-in and custom skins via registerSkin() without reloading the stream.',
  },
  {
    tag: 'WEBVTT',
    title: 'Subtitles, Chapters & Sprite Thumbnails',
    description:
      'Built-in WebVTT parser powering styled custom subtitle overlays, progress-bar chapter markers, and xywh sprite thumbnail seek previews out of the box.',
  },
  {
    tag: 'STREAMING',
    title: 'Pluggable HLS & DASH Adapters',
    description:
      'Auto-detects Safari native HLS and accepts lazily injected hls.js or dashjs via SourceAdapter — unlocking ABR quality switching while keeping the core tiny.',
  },
  {
    tag: 'WEB APIS',
    title: 'PiP, Media Session & Container Queries',
    description:
      'Native Picture-in-Picture, OS media controls & lock-screen metadata via Media Session API, Fullscreen with iOS/CSS fallbacks, and polling-free @container responsive controls.',
  },
  {
    tag: 'REACT',
    title: 'First-Class React Wrapper',
    description:
      'Declarative <MPlayer /> component and useMPlayer hook from @dohoons/mplayer-react — engineered to handle React 18/19 StrictMode double-mounts safely.',
  },
];

export const CODE_EXAMPLES: CodeExample[] = [
  {
    id: 'vanilla',
    label: 'Vanilla TS',
    filename: 'main.ts',
    code: `import { MPlayer } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#hero-video', {
  skin: 'basic', // 'basic' | 'minimal' | custom SkinDefinition
  aspectRatio: '16 / 9',
  volume: 0.8,
  subtitles: [
    { src: './media/subtitles-en.vtt', srclang: 'en', label: 'English', default: true },
  ],
  chapters: './media/chapters.vtt',
  thumbnails: './media/thumbnails.vtt',
});

player.on('chapterchange', ({ chapter }) => {
  console.log('Now playing:', chapter?.title);
});`,
  },
  {
    id: 'react',
    label: 'React',
    filename: 'VideoCard.tsx',
    code: `import { useRef } from 'react';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoCard() {
  const ref = useRef<MPlayerHandle>(null);

  return (
    <MPlayer
      ref={ref}
      type="video"
      skin="minimal"
      src="./media/VfE_html5.mp4"
      poster="./media/poster.png"
      aspectRatio="16 / 9"
      theme={{ accent: '#ef4444' }}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
  );
}`,
  },
  {
    id: 'streaming',
    label: 'HLS / DASH',
    filename: 'streaming.ts',
    code: `import { MPlayer, createHlsAdapter, createDashAdapter } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#live-video', {
  skin: 'basic',
  src: 'https://example.com/live/master.m3u8',
  adapters: [
    createHlsAdapter({
      Hls: () => import('hls.js').then((m) => m.default),
    }),
    createDashAdapter({
      dashjs: () => import('dashjs'),
    }),
  ],
});

player.on('qualitieschange', ({ qualities }) => {
  console.log('Available qualities:', qualities);
});`,
  },
  {
    id: 'skin',
    label: 'Custom Skin',
    filename: 'my-skin.ts',
    code: `import { MPlayer, ICONS, registerSkin } from '@dohoons/mplayer';

// Drop standard data-mp-* slots into any markup to wire controls, ARIA & subtitles automatically
registerSkin({
  name: 'compact-bar',
  render({ mediaType }) {
    const root = document.createElement('div');
    root.className = \`mp-root mp-is-\${mediaType}\`;
    root.setAttribute('tabindex', '0');
    root.innerHTML = \`
      <div class="mp-media" data-mp-media></div>
      <div class="mp-controls" data-mp-controls>
        <button data-mp-play>\${ICONS.play}</button>
        <div class="mp-slider" data-mp-progress>
          <div class="mp-slider-rail"><div class="mp-slider-fill" data-mp-slider-fill></div></div>
        </div>
        <span data-mp-time-current>00:00</span>
      </div>\`;
    return root;
  },
});

new MPlayer('#video', { skin: 'compact-bar' });`,
  },
];

export const API_OPTIONS: ApiRow[] = [
  { name: 'skin', type: 'string | SkinDefinition', defaultOrSignature: "'basic'", description: 'Built-in skin (basic, minimal) or custom skin definition' },
  { name: 'theme', type: 'Record<string, string>', defaultOrSignature: 'undefined', description: 'CSS custom property (--mp-*) override map (e.g. { accent: "#06b6d4" })' },
  { name: 'src', type: 'string | SourceItem[]', defaultOrSignature: 'undefined', description: 'Single media URL or multi-format/MIME source array' },
  { name: 'aspectRatio', type: 'string', defaultOrSignature: 'undefined', description: 'CSS aspect ratio for video containers (e.g. "16 / 9")' },
  { name: 'flexible', type: 'boolean', defaultOrSignature: 'false', description: 'Fill parent container using absolute 100% sizing' },
  { name: 'subtitles', type: 'SubtitleTrack[]', defaultOrSignature: '[]', description: 'WebVTT subtitle tracks with multi-language switching & default flag' },
  { name: 'chapters', type: 'ChapterItem[] | string', defaultOrSignature: 'undefined', description: 'Chapter item array or WebVTT URL / inline text' },
  { name: 'thumbnails', type: 'string | ThumbnailResolver', defaultOrSignature: 'undefined', description: 'WebVTT sprite (xywh) URL or custom thumbnail resolver callback' },
  { name: 'playlist', type: 'PlaylistItem[]', defaultOrSignature: '[]', description: 'Multi-track playlist queue synced with repeat & shuffle' },
  { name: 'adapters', type: 'SourceAdapter[]', defaultOrSignature: '[]', description: 'Pluggable streaming adapter chain (HLS, DASH, custom)' },
  { name: 'contextMenu', type: 'boolean | ContextMenuItem[]', defaultOrSignature: 'true', description: 'Enable default right-click menu or supply custom nested menu items' },
  { name: 'keyboard', type: 'boolean | KeyboardConfig', defaultOrSignature: 'true', description: 'Focus-scoped keyboard shortcuts and seek/volume step config' },
  { name: 'mediaSession', type: 'boolean | MediaMetadataConfig', defaultOrSignature: 'true', description: 'OS media keys and lock-screen metadata via Media Session API' },
];

export const API_METHODS: ApiRow[] = [
  { name: 'play() / pause() / togglePlay()', type: 'Method', defaultOrSignature: 'Promise<void> | this', description: 'Start, pause, or toggle media playback' },
  { name: 'seek(sec) / seekBy(delta)', type: 'Method', defaultOrSignature: 'this', description: 'Jump to an absolute timestamp or relative offset in seconds' },
  { name: 'setSkin(skin) / setTheme(tokens)', type: 'Method', defaultOrSignature: 'this', description: 'Hot-swap skins without reloading media / update CSS tokens live' },
  { name: 'setSource(src, meta?)', type: 'Method', defaultOrSignature: 'Promise<void>', description: 'Load a new source via adapter matching and refresh Media Session metadata' },
  { name: 'setSubtitle(idx) / toggleSubtitles()', type: 'Method', defaultOrSignature: 'this', description: 'Activate subtitle track by index (-1 disables) or toggle active state' },
  { name: 'seekToChapter(idx)', type: 'Method', defaultOrSignature: 'this', description: 'Seek directly to the start of a chapter' },
  { name: 'playTrack(idx) / nextTrack() / prevTrack()', type: 'Method', defaultOrSignature: 'Promise<void>', description: 'Navigate playlist tracks programmatically' },
  { name: 'getQualities() / setQuality(id)', type: 'Method', defaultOrSignature: 'QualityLevel[] | this', description: 'Inspect and switch HLS/DASH ABR quality levels' },
  { name: 'toggleFullscreen() / togglePiP()', type: 'Method', defaultOrSignature: 'Promise<void>', description: 'Toggle Fullscreen or Picture-in-Picture mode' },
  { name: 'on(evt, fn) / once(evt, fn) / off(evt, fn?)', type: 'Method', defaultOrSignature: '() => void', description: 'Type-safe event subscription returning an unsubscribe function' },
  { name: 'destroy()', type: 'Method', defaultOrSignature: 'void', description: 'Clean up listeners, observers, and adapters, restoring the original DOM element' },
];

export const API_EVENTS: ApiRow[] = [
  { name: 'ready / destroy', type: 'Lifecycle', defaultOrSignature: '{ player }', description: 'Fired after initialization / right before teardown' },
  { name: 'play / pause / timeupdate / ended', type: 'Native Media', defaultOrSignature: 'Event', description: 'All 22 standard HTMLMediaElement events forwarded with full types' },
  { name: 'skinchange', type: 'UI', defaultOrSignature: '{ skin }', description: 'Fired when the active skin changes' },
  { name: 'resize', type: 'UI', defaultOrSignature: '{ width, height, tier }', description: 'ResizeObserver update with computed sm / md / lg size tier' },
  { name: 'chapterchange / chaptersloaded', type: 'Chapters', defaultOrSignature: '{ chapter, index }', description: 'Active chapter transition / chapter list parsed' },
  { name: 'trackchange / playlistchange', type: 'Playlist', defaultOrSignature: '{ item, index }', description: 'Current playlist track changed / queue mutated' },
  { name: 'subtitlechange', type: 'Subtitles', defaultOrSignature: '{ track, index }', description: 'Active subtitle track changed or disabled' },
  { name: 'qualitieschange / qualitychange', type: 'Streaming', defaultOrSignature: '{ qualities } / { quality, id }', description: 'HLS/DASH quality manifest discovered / active level switched' },
  { name: 'fullscreenchange / pipchange', type: 'Web API', defaultOrSignature: '{ isFullscreen } / { isPiP }', description: 'Fullscreen and Picture-in-Picture state transitions' },
];

export const KEYBOARD_SHORTCUTS = [
  { keys: 'Space / K', action: 'Play / Pause' },
  { keys: '← / →', action: 'Seek ±5s' },
  { keys: 'J / L', action: 'Seek ±10s' },
  { keys: '↑ / ↓', action: 'Volume ±5%' },
  { keys: 'M', action: 'Toggle mute' },
  { keys: 'F', action: 'Toggle fullscreen' },
  { keys: 'P', action: 'Picture-in-Picture' },
  { keys: 'C', action: 'Toggle subtitles' },
  { keys: '0 – 9', action: 'Jump to 0% – 90%' },
];

export const CSS_TOKENS: ApiRow[] = [
  { name: '--mp-accent', type: 'Color', defaultOrSignature: '#f59e0b', description: 'Progress fill, active toggle state, and focus ring accent' },
  { name: '--mp-accent-glow', type: 'Color', defaultOrSignature: 'rgba(245,158,11,.35)', description: 'Slider thumb halo glow color' },
  { name: '--mp-bg', type: 'Color', defaultOrSignature: '#0b0c10', description: 'Root player backdrop color' },
  { name: '--mp-text / --mp-text-muted', type: 'Color', defaultOrSignature: '#f4f5f7', description: 'Control icon foreground and muted timecode text colors' },
  { name: '--mp-radius', type: 'Length', defaultOrSignature: '12px', description: 'Outer player border radius' },
  { name: '--mp-control-height', type: 'Length', defaultOrSignature: '46px', description: 'Control bar height (automatically offsets the subtitle overlay)' },
];
