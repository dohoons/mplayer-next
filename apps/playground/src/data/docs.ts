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
  { value: '18 kB', label: 'Core Gzip' },
  { value: '@layer + data-*', label: 'Any CSS System' },
  { value: 'React 18/19', label: 'Component & Primitives' },
  { value: 'defineTheme()', label: 'Shareable Themes' },
];

export const FEATURES: FeatureItem[] = [
  {
    tag: 'THEMES',
    title: 'First-Class Themes with defineTheme()',
    description:
      'Pass built-in themes ("basic", "minimal", "none"), author your own in 5 lines with defineTheme(), or drop in any 3rd-party theme package directly via theme={communityTheme}.',
  },
  {
    tag: 'ANY CSS',
    title: 'Works with Tailwind, Panda, StyleX, Emotion & MUI',
    description:
      'Built-in styles live inside @layer mplayer with inbound isolation, standard data-* states (data-playing, data-muted, data-size), and slotProps/classNames for zero-friction overrides.',
  },
  {
    tag: 'PRIMITIVES',
    title: 'Headless React Primitives (<MPlayer.Root>)',
    description:
      'Compose custom player layouts and icons with <MPlayer.Controls>, <MPlayer.PlayButton>, and <MPlayer.SeekSlider> — compatible with MUI styled(), Emotion, StyleX, and Tailwind.',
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
    tag: 'CORE',
    title: 'Zero-Dependency & Clean Teardown',
    description:
      'Wraps native <video> and <audio> with a unified API. Every listener is managed via AbortController and ResizeObserver so destroy() restores the original DOM cleanly.',
  },
];

export const CODE_EXAMPLES: CodeExample[] = [
  {
    id: 'vanilla',
    label: 'Vanilla TS',
    filename: 'main.ts',
    code: `import { MPlayer } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css'; // @layer mplayer (isolated & easily overridden)

const player = new MPlayer('#hero-video', {
  theme: 'basic', // 'basic' | 'minimal' | 'none' | ThemeDefinition
  tokens: { accent: '#2563eb', radius: '16px' },
  aspectRatio: '16 / 9',
  subtitles: [
    { src: './media/subtitles-en.vtt', srclang: 'en', label: 'English', default: true },
  ],
  chapters: './media/chapters.vtt',
});

player.on('chapterchange', ({ chapter }) => console.log(chapter?.title));`,
  },
  {
    id: 'define-theme',
    label: 'defineTheme()',
    filename: 'my-theme.ts',
    code: `import { defineTheme } from '@dohoons/mplayer';
import { MPlayer } from '@dohoons/mplayer-react';

// Define a shareable theme (no HTML required!) or import one from npm
export const oceanTheme = defineTheme({
  name: 'ocean-glass',
  extends: 'minimal', // or 'none' for a pure Tailwind / StyleX / Emotion theme
  tokens: { accent: '#06b6d4', radius: '18px' },
  classNames: {
    controls: 'backdrop-blur-md bg-slate-950/80',
  },
});

// Pass your own or a 3rd-party theme directly into \`theme\`
<MPlayer theme={oceanTheme} src="./media/VfE_html5.mp4" />`,
  },
  {
    id: 'css-systems',
    label: 'Tailwind · StyleX · Emotion',
    filename: 'styling.tsx',
    code: `import { MPlayer } from '@dohoons/mplayer-react';

// 1) Tailwind / Panda CSS / CSS Modules — use classNames + data-[state] selectors
<MPlayer
  theme="basic"
  classNames={{
    root: 'rounded-2xl shadow-xl',
    controls: 'bg-slate-950/85 data-[playing]:opacity-0',
    playButton: 'hover:bg-sky-500/20 rounded-full',
  }}
  src="/video.mp4"
/>

// 2) StyleX — pass stylex.props() directly via slotProps (className + style)
<MPlayer
  theme="none"
  slotProps={{
    root: stylex.props(styles.root),
    controls: stylex.props(styles.controls),
    playButton: stylex.props(styles.playBtn),
  }}
  src="/video.mp4"
/>`,
  },
  {
    id: 'primitives',
    label: 'React Primitives (MUI / Radix)',
    filename: 'CustomPlayer.tsx',
    code: `import { MPlayer } from '@dohoons/mplayer-react';
// Works seamlessly with MUI styled(), Emotion, StyleX, Panda, or Tailwind

export function CustomPlayer() {
  return (
    <MPlayer.Root src="/video.mp4" className="group relative rounded-2xl overflow-hidden bg-black">
      <MPlayer.Video className="w-full aspect-video" />
      <MPlayer.Subtitles />
      <MPlayer.Controls className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-black/75 px-3 py-2 text-white">
        <MPlayer.PlayButton className="px-2.5 py-1 rounded-lg bg-white/15">
          {({ playing }) => (playing ? 'Pause' : 'Play')}
        </MPlayer.PlayButton>
        <MPlayer.SeekSlider className="flex-1" />
        <MPlayer.Time className="font-mono text-xs" />
        <MPlayer.FullscreenButton className="px-2 py-1 rounded-lg bg-white/10">
          FS
        </MPlayer.FullscreenButton>
      </MPlayer.Controls>
    </MPlayer.Root>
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
  theme: 'basic',
  src: 'https://example.com/live/master.m3u8',
  adapters: [
    createHlsAdapter({ Hls: () => import('hls.js').then((m) => m.default) }),
    createDashAdapter({ dashjs: () => import('dashjs') }),
  ],
});

player.on('qualitieschange', ({ qualities }) => console.log(qualities));`,
  },
];

export const API_OPTIONS: ApiRow[] = [
  { name: 'theme', type: "BuiltInThemeName | ThemeDefinition", defaultOrSignature: "'basic'", description: "Built-in theme ('basic', 'minimal', 'none') or any ThemeDefinition from defineTheme()" },
  { name: 'tokens', type: 'Record<string, string>', defaultOrSignature: 'undefined', description: 'CSS custom property (--mp-*) design token overrides' },
  { name: 'classNames', type: 'Partial<Record<MPlayerSlot, string>>', defaultOrSignature: 'undefined', description: 'Per-slot className overrides (Tailwind, Panda CSS, CSS Modules, Emotion)' },
  { name: 'slotProps', type: 'Partial<Record<MPlayerSlot, SlotStyleProps>>', defaultOrSignature: 'undefined', description: 'Per-slot { className, style } overrides (StyleX, inline styles, MUI)' },
  { name: 'src', type: 'string | SourceItem[]', defaultOrSignature: 'undefined', description: 'Single media URL or multi-format/MIME source array' },
  { name: 'aspectRatio', type: 'string', defaultOrSignature: 'undefined', description: 'CSS aspect ratio for video containers (e.g. "16 / 9")' },
  { name: 'subtitles', type: 'SubtitleTrack[]', defaultOrSignature: '[]', description: 'WebVTT subtitle tracks with multi-language switching & default flag' },
  { name: 'chapters', type: 'ChapterItem[] | string', defaultOrSignature: 'undefined', description: 'Chapter item array or WebVTT URL / inline text' },
  { name: 'thumbnails', type: 'string | ThumbnailResolver', defaultOrSignature: 'undefined', description: 'WebVTT sprite (xywh) URL or custom thumbnail resolver callback' },
  { name: 'playlist', type: 'PlaylistItem[]', defaultOrSignature: '[]', description: 'Multi-track playlist queue synced with repeat & shuffle' },
  { name: 'adapters', type: 'SourceAdapter[]', defaultOrSignature: '[]', description: 'Pluggable streaming adapter chain (HLS, DASH, custom)' },
  { name: 'contextMenu', type: 'boolean | ContextMenuItem[]', defaultOrSignature: 'true', description: 'Enable default right-click menu or supply custom nested menu items' },
  { name: 'keyboard', type: 'boolean | KeyboardConfig', defaultOrSignature: 'true', description: 'Focus-scoped keyboard shortcuts and seek/volume step config' },
];

export const API_METHODS: ApiRow[] = [
  { name: 'defineTheme(def)', type: 'Helper', defaultOrSignature: 'ThemeDefinition', description: 'Declare a reusable, shareable theme (token/slot-based or custom layout)' },
  { name: 'play() / pause() / togglePlay()', type: 'Method', defaultOrSignature: 'Promise<void> | this', description: 'Start, pause, or toggle media playback' },
  { name: 'seek(sec) / seekBy(delta)', type: 'Method', defaultOrSignature: 'this', description: 'Jump to an absolute timestamp or relative offset in seconds' },
  { name: 'setTheme(theme) / setTokens(tokens)', type: 'Method', defaultOrSignature: 'this', description: 'Hot-swap themes without reloading media / update CSS tokens live' },
  { name: 'setClassNames(map) / setSlotProps(map)', type: 'Method', defaultOrSignature: 'this', description: 'Update per-slot classNames or { className, style } dynamically' },
  { name: 'setSource(src, meta?)', type: 'Method', defaultOrSignature: 'Promise<void>', description: 'Load a new source via adapter matching and refresh Media Session metadata' },
  { name: 'setSubtitle(idx) / toggleSubtitles()', type: 'Method', defaultOrSignature: 'this', description: 'Activate subtitle track by index (-1 disables) or toggle active state' },
  { name: 'seekToChapter(idx)', type: 'Method', defaultOrSignature: 'this', description: 'Seek directly to the start of a chapter' },
  { name: 'playTrack(idx) / nextTrack() / prevTrack()', type: 'Method', defaultOrSignature: 'Promise<void>', description: 'Navigate playlist tracks programmatically' },
  { name: 'getQualities() / setQuality(id)', type: 'Method', defaultOrSignature: 'QualityLevel[] | this', description: 'Inspect and switch HLS/DASH ABR quality levels' },
  { name: 'on(evt, fn) / once(evt, fn) / off(evt, fn?)', type: 'Method', defaultOrSignature: '() => void', description: 'Type-safe event subscription returning an unsubscribe function' },
  { name: 'destroy()', type: 'Method', defaultOrSignature: 'void', description: 'Clean up listeners, observers, and adapters, restoring the original DOM element' },
];

export const API_EVENTS: ApiRow[] = [
  { name: 'ready / destroy', type: 'Lifecycle', defaultOrSignature: '{ player }', description: 'Fired after initialization / right before teardown' },
  { name: 'play / pause / timeupdate / ended', type: 'Native Media', defaultOrSignature: 'Event', description: 'All 22 standard HTMLMediaElement events forwarded with full types' },
  { name: 'themechange', type: 'UI', defaultOrSignature: '{ theme }', description: 'Fired when the active theme changes' },
  { name: 'resize', type: 'UI', defaultOrSignature: '{ width, height, tier }', description: 'ResizeObserver update with computed sm / md / lg data-size tier' },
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
  { name: 'data-playing / data-paused / data-muted', type: 'State Attr', defaultOrSignature: 'boolean attr', description: 'Standard state attributes for Tailwind data-[playing]:* & CSS [data-playing]' },
  { name: 'data-fullscreen / data-pip / data-size', type: 'State Attr', defaultOrSignature: 'attr / sm|md|lg', description: 'Synced viewport, PiP, and ResizeObserver breakpoint state attributes' },
];
