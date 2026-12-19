export interface DocTableColumn {
  key: string;
  label: string;
  mono?: boolean;
}

export type DocBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'callout'; tone: 'info' | 'tip'; title: string; text: string }
  | { type: 'code'; filename?: string; lang?: string; code: string }
  | { type: 'list'; items: { term?: string; text: string }[] }
  | {
      type: 'table';
      columns: DocTableColumn[];
      rows: Record<string, string>[];
    };

export interface DocSection {
  id: string;
  title: string;
  blocks: DocBlock[];
}

export interface DocPage {
  slug: string;
  group: string;
  title: string;
  summary: string;
  badge?: string;
  sections: DocSection[];
}

export interface DocGroup {
  id: string;
  label: string;
  slugs: string[];
}

export const DOC_GROUPS: DocGroup[] = [
  {
    id: 'start',
    label: 'Getting Started',
    slugs: ['getting-started'],
  },
  {
    id: 'styling',
    label: 'Styling & Themes',
    slugs: ['themes', 'css-frameworks', 'slots-and-tokens'],
  },
  {
    id: 'guides',
    label: 'Features & Guides',
    slugs: ['webvtt', 'playlists-and-media-session', 'streaming', 'keyboard-and-context-menu'],
  },
  {
    id: 'react',
    label: 'React',
    slugs: ['react-component', 'react-primitives'],
  },
  {
    id: 'api',
    label: 'Core API Reference',
    slugs: ['api-options', 'api-methods', 'api-events'],
  },
];

export const DOC_PAGES: DocPage[] = [
  /* ========================================================================
     1. GETTING STARTED
     ======================================================================== */
  {
    slug: 'getting-started',
    group: 'Getting Started',
    title: 'Getting Started',
    summary:
      'Install @dohoons/mplayer (core) and optionally @dohoons/mplayer-react, choose a stylesheet bundle, and mount your first video or audio player in seconds.',
    badge: 'v1.1',
    sections: [
      {
        id: 'installation',
        title: 'Installation',
        blocks: [
          {
            type: 'paragraph',
            text: '@dohoons/mplayer is split into a zero-dependency Vanilla TypeScript core and an optional React 18/19 wrapper. Both packages ship ESM, CJS, and full TypeScript declarations.',
          },
          {
            type: 'code',
            filename: 'terminal',
            lang: 'bash',
            code: `# Core only (Vanilla JS / TypeScript / Vue / Svelte / Solid)
npm install @dohoons/mplayer

# Core + Official React 18/19 wrapper (Component, Hook & Headless Primitives)
npm install @dohoons/mplayer @dohoons/mplayer-react`,
          },
        ],
      },
      {
        id: 'css-imports',
        title: 'Stylesheet Imports (@layer mplayer)',
        blocks: [
          {
            type: 'paragraph',
            text: 'All built-in CSS is wrapped inside @layer mplayer with inbound isolation (isolation: isolate and defensive resets on buttons/SVGs). Host CSS never breaks built-in controls, while your own Tailwind, Panda, StyleX, Emotion, MUI, or plain CSS overrides cleanly without !important.',
          },
          {
            type: 'table',
            columns: [
              { key: 'path', label: 'Import Path', mono: true },
              { key: 'contents', label: 'Includes' },
              { key: 'when', label: 'Best For' },
            ],
            rows: [
              {
                path: '@dohoons/mplayer/styles.css',
                contents: 'base + basic + minimal',
                when: 'Default — quick start or runtime theme switching',
              },
              {
                path: '@dohoons/mplayer/themes/basic.css',
                contents: 'base + basic only',
                when: 'Shipping only the classic broadcast control bar',
              },
              {
                path: '@dohoons/mplayer/themes/minimal.css',
                contents: 'base + minimal only',
                when: 'Shipping only the floating glass pill bar',
              },
              {
                path: '@dohoons/mplayer/themes/base.css',
                contents: 'Core layout, isolation & tokens only',
                when: 'Building a custom theme with your own control bar CSS',
              },
              {
                path: '(No CSS import)',
                contents: 'Zero library CSS',
                when: 'Using theme="none" or <MPlayer.Root> with Tailwind / StyleX / Emotion / MUI',
              },
            ],
          },
        ],
      },
      {
        id: 'quick-start-vanilla',
        title: 'Quick Start — Vanilla TypeScript',
        blocks: [
          {
            type: 'paragraph',
            text: 'Pass a CSS selector or an existing HTMLVideoElement / HTMLAudioElement to new MPlayer(). Calling player.destroy() removes all listeners and restores your original media element cleanly.',
          },
          {
            type: 'code',
            filename: 'main.ts',
            lang: 'ts',
            code: `import { MPlayer } from '@dohoons/mplayer';
import '@dohoons/mplayer/styles.css';

const player = new MPlayer('#hero-video', {
  theme: 'basic', // 'basic' | 'minimal' | 'none' | ThemeDefinition
  tokens: { accent: '#2563eb', radius: '16px' },
  aspectRatio: '16 / 9',
  src: '/media/demo.mp4',
  poster: '/media/poster.png',
  subtitles: [
    { src: '/media/en.vtt', srclang: 'en', label: 'English', default: true },
  ],
  chapters: '/media/chapters.vtt',
  thumbnails: '/media/thumbs.vtt',
});

player.on('chapterchange', ({ chapter }) => {
  console.log('Active chapter:', chapter?.title);
});`,
          },
        ],
      },
      {
        id: 'quick-start-react',
        title: 'Quick Start — React 18 / 19',
        blocks: [
          {
            type: 'paragraph',
            text: 'Use <MPlayer /> for drop-in declarative playback with reactive theme, token, and source updates, or compose custom JSX with <MPlayer.Root> primitives. Both are completely safe under React StrictMode double-mounts.',
          },
          {
            type: 'code',
            filename: 'VideoPlayer.tsx',
            lang: 'tsx',
            code: `import { useRef } from 'react';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/styles.css';

export function VideoPlayer() {
  const playerRef = useRef<MPlayerHandle>(null);

  return (
    <MPlayer
      ref={playerRef}
      type="video"
      theme="basic"
      tokens={{ accent: '#2563eb' }}
      aspectRatio="16 / 9"
      src="/media/demo.mp4"
      poster="/media/poster.png"
      onPlay={() => console.log('Playing')}
      onChapterChange={({ chapter }) => console.log(chapter?.title)}
    />
  );
}`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     2. THEMES & defineTheme()
     ======================================================================== */
  {
    slug: 'themes',
    group: 'Styling & Themes',
    title: 'Theme System & defineTheme()',
    summary:
      'Switch between built-in themes at runtime, author portable custom themes without writing HTML, or publish and consume 3rd-party community themes.',
    sections: [
      {
        id: 'built-in-themes',
        title: 'Built-in Themes',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'name', label: 'Theme', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              {
                name: 'basic',
                desc: 'Classic broadcast player with full-width bottom control bar, progress track on top, hover previews, volume, speed, CC, PiP, and fullscreen.',
              },
              {
                name: 'minimal',
                desc: 'Modern floating frosted-glass pill bar with generous spacing, ideal for editorial showcases and embeds.',
              },
              {
                name: 'none',
                desc: 'Clean headless DOM structure with standard data-mp-* slots and data-* state attributes, zero built-in theme classes — ideal for Tailwind, StyleX, Panda, or Emotion.',
              },
            ],
          },
          {
            type: 'callout',
            tone: 'tip',
            title: 'Hot-Swapping Themes Without Reloading Media',
            text: 'Calling player.setTheme("minimal") or updating the React theme prop preserves playback state, currentTime, buffered data, and active media streams without recreating the <video> or <audio> element.',
          },
        ],
      },
      {
        id: 'define-theme-style',
        title: 'Authoring a Style-Only Theme (Zero HTML)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Use defineTheme() to declare a reusable theme object. Set extends to "basic", "minimal", or "none" so you never have to write DOM markup unless you want a custom layout.',
          },
          {
            type: 'code',
            filename: 'ocean-theme.ts',
            lang: 'ts',
            code: `import { defineTheme } from '@dohoons/mplayer';

export const oceanGlassTheme = defineTheme({
  name: 'ocean-glass',
  extends: 'minimal',
  tokens: {
    accent: '#0284c7',
    'accent-glow': 'rgba(2, 132, 199, 0.35)',
    radius: '18px',
  },
  classNames: {
    controls: 'backdrop-blur-xl bg-slate-950/80',
    playButton: 'hover:scale-105 transition-transform',
  },
  slotProps: {
    progressFill: {
      style: { background: 'linear-gradient(90deg, #38bdf8, #0284c7)' },
    },
  },
});`,
          },
          {
            type: 'code',
            filename: 'usage.tsx',
            lang: 'tsx',
            code: `import { MPlayer } from '@dohoons/mplayer-react';
import { oceanGlassTheme } from './ocean-theme';

// Pass directly — no global registration side effects required
<MPlayer theme={oceanGlassTheme} src="/video.mp4" />;`,
          },
        ],
      },
      {
        id: 'define-theme-custom-dom',
        title: 'Custom Layout Theme (render + mount)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Provide a render() function when you want a completely bespoke control layout. Any element carrying a standard data-mp-* attribute (e.g. data-mp-play, data-mp-progress, data-mp-time-current) is automatically wired to playback controls, ARIA states, and Pointer Events sliders.',
          },
          {
            type: 'code',
            filename: 'studio-tape-theme.ts',
            lang: 'ts',
            code: `import { defineTheme, ICONS } from '@dohoons/mplayer';

export const studioTapeTheme = defineTheme({
  name: 'studio-tape',
  className: 'my-studio-tape',
  tokens: {
    accent: '#f59e0b',
    radius: '10px',
  },
  render({ mediaType }) {
    const root = document.createElement('div');
    root.className = 'mp-root my-studio-tape';
    root.setAttribute('tabindex', '0');
    root.innerHTML = \`
      <div class="mp-media" data-mp-media></div>
      <div class="mp-poster" data-mp-poster hidden></div>
      <div class="mp-subtitles" data-mp-subtitles aria-live="polite"></div>
      <div class="tape-bar" data-mp-controls>
        <button type="button" data-mp-play>\${ICONS.play}</button>
        <div data-mp-progress>
          <div data-mp-slider-rail>
            <div data-mp-buffered></div>
            <div data-mp-slider-markers></div>
            <div data-mp-slider-fill></div>
            <div data-mp-slider-thumb></div>
          </div>
        </div>
        <span data-mp-time-current>00:00</span>
        \${mediaType === 'video' ? \`<button type="button" data-mp-fullscreen>\${ICONS.fullscreenEnter}</button>\` : ''}
      </div>
    \`;
    return root;
  },
  mount({ container, player }) {
    // Optional lifecycle hook; return a cleanup function if you add custom listeners
    const unsub = player.on('play', () => container.dataset.started = 'true');
    return () => unsub();
  },
});`,
          },
        ],
      },
      {
        id: 'third-party-themes',
        title: 'Publishing & Consuming 3rd-Party Themes',
        blocks: [
          {
            type: 'paragraph',
            text: 'Because defineTheme() returns a plain, tree-shakable TypeScript object, anyone can publish a theme package on npm (e.g. mplayer-theme-cinema) and users simply import and pass it to theme={cinemaTheme}. You can also register themes globally by string name via registerTheme(myTheme) if you prefer string-based switching.',
          },
          {
            type: 'code',
            filename: 'registry.ts',
            lang: 'ts',
            code: `import { registerTheme, listThemes, getTheme } from '@dohoons/mplayer';
import { oceanGlassTheme } from './ocean-theme';

registerTheme(oceanGlassTheme);
console.log(listThemes()); // ['basic', 'minimal', 'none', 'ocean-glass']
const player = new MPlayer('#video', { theme: 'ocean-glass' });`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     3. CSS FRAMEWORKS RECIPES
     ======================================================================== */
  {
    slug: 'css-frameworks',
    group: 'Styling & Themes',
    title: 'Tailwind, Panda, StyleX, Emotion & MUI',
    summary:
      'MPlayer imposes zero styling lock-in. Pick the integration pattern that matches your application CSS architecture.',
    sections: [
      {
        id: 'why-it-works',
        title: 'How Zero-Friction Styling Works',
        blocks: [
          {
            type: 'list',
            items: [
              {
                term: 'CSS Cascade Layer (@layer mplayer)',
                text: 'Unlayered CSS (Tailwind utilities, Emotion, MUI, StyleX, CSS Modules) always beats @layer mplayer automatically — no !important hacks needed.',
              },
              {
                term: 'classNames vs slotProps',
                text: 'Use classNames for string-based systems (Tailwind, Panda CSS, CSS Modules, Vanilla Extract, Emotion css()) and slotProps for systems that return { className, style } objects like StyleX.',
              },
              {
                term: 'Standard data-* State Attributes',
                text: 'React to playback state purely in CSS via [data-playing], [data-paused], [data-muted], [data-buffering], [data-fullscreen], [data-active], [data-focus-within], and [data-size="sm|md|lg"].',
              },
            ],
          },
        ],
      },
      {
        id: 'tailwind',
        title: 'Tailwind CSS',
        blocks: [
          {
            type: 'paragraph',
            text: 'Either customize a built-in theme with classNames, or set theme="none" (with zero MPlayer CSS imported) and style slots directly using Tailwind data-[*] variants.',
          },
          {
            type: 'code',
            filename: 'TailwindPlayer.tsx',
            lang: 'tsx',
            code: `import { MPlayer } from '@dohoons/mplayer-react';

export function TailwindPlayer() {
  return (
    <MPlayer
      theme="none"
      src="/media/demo.mp4"
      classNames={{
        root: 'group relative overflow-hidden rounded-2xl bg-slate-950 shadow-2xl',
        media: 'aspect-video w-full',
        controls:
          'absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-slate-950/80 px-3 py-2 text-white backdrop-blur-md transition-opacity group-data-[playing]:opacity-0 group-data-[active]:opacity-100',
        playButton: 'flex size-9 items-center justify-center rounded-lg bg-sky-500 text-white hover:bg-sky-400',
        progressSlider: 'flex-1 h-4 flex items-center cursor-pointer',
        progressFill: 'bg-sky-400 rounded-full',
        time: 'font-mono text-xs text-slate-300',
      }}
    />
  );
}`,
          },
        ],
      },
      {
        id: 'panda',
        title: 'Panda CSS',
        blocks: [
          {
            type: 'code',
            filename: 'PandaPlayer.tsx',
            lang: 'tsx',
            code: `import { css } from '../styled-system/css';
import { MPlayer } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/themes/minimal.css';

export function PandaPlayer() {
  return (
    <MPlayer
      theme="minimal"
      src="/media/demo.mp4"
      classNames={{
        root: css({ rounded: '2xl', shadow: 'xl', border: '1px solid token(colors.slate.200)' }),
        controls: css({ bg: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(16px)' }),
        playButton: css({ _hover: { bg: 'sky.500/20', color: 'sky.300' } }),
      }}
    />
  );
}`,
          },
        ],
      },
      {
        id: 'stylex',
        title: 'StyleX',
        blocks: [
          {
            type: 'paragraph',
            text: 'stylex.props() returns a { className, style } object. Pass it directly to slotProps on <MPlayer />, or spread it directly onto Headless Primitives (<MPlayer.Root {...stylex.props(styles.root)}>).',
          },
          {
            type: 'code',
            filename: 'StyleXPlayer.tsx',
            lang: 'tsx',
            code: `import * as stylex from '@stylexjs/stylex';
import { MPlayer } from '@dohoons/mplayer-react';

const styles = stylex.create({
  root: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#020617' },
  controls: { paddingInline: 14, gap: 10, backgroundColor: 'rgba(2, 6, 23, 0.82)' },
  playBtn: { borderRadius: 999, color: '#38bdf8' },
});

export function StyleXPlayer() {
  return (
    <MPlayer
      theme="basic"
      src="/media/demo.mp4"
      slotProps={{
        root: stylex.props(styles.root),
        controls: stylex.props(styles.controls),
        playButton: stylex.props(styles.playBtn),
      }}
    />
  );
}`,
          },
        ],
      },
      {
        id: 'mui-emotion',
        title: 'MUI & Emotion (styled())',
        blocks: [
          {
            type: 'paragraph',
            text: 'For MUI (Emotion or Pigment CSS) and classic Emotion apps, combine Headless Primitives (<MPlayer.Root>, <MPlayer.Controls>, <MPlayer.PlayButton>) with styled() so your theme tokens and sx props flow naturally.',
          },
          {
            type: 'code',
            filename: 'MuiPlayer.tsx',
            lang: 'tsx',
            code: `import { styled } from '@mui/material/styles';
import { MPlayer } from '@dohoons/mplayer-react';

const PlayerShell = styled(MPlayer.Root)(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius * 2,
  overflow: 'hidden',
  backgroundColor: theme.palette.common.black,
  boxShadow: theme.shadows[8],
}));

const ControlBar = styled(MPlayer.Controls)(({ theme }) => ({
  position: 'absolute',
  insetInline: theme.spacing(1.5),
  bottom: theme.spacing(1.5),
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  padding: theme.spacing(1, 1.5),
  borderRadius: theme.shape.borderRadius * 1.5,
  backgroundColor: 'rgba(15, 23, 42, 0.82)',
  backdropFilter: 'blur(14px)',
  color: theme.palette.common.white,
}));

export function MuiVideoPlayer() {
  return (
    <PlayerShell src="/media/demo.mp4">
      <MPlayer.Video style={{ width: '100%', display: 'block' }} />
      <ControlBar>
        <MPlayer.PlayButton>{({ playing }) => (playing ? 'Pause' : 'Play')}</MPlayer.PlayButton>
        <MPlayer.SeekSlider style={{ flex: 1 }} />
        <MPlayer.Time />
        <MPlayer.FullscreenButton />
      </ControlBar>
    </PlayerShell>
  );
}`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     4. SLOTS, TOKENS & DATA ATTRIBUTES
     ======================================================================== */
  {
    slug: 'slots-and-tokens',
    group: 'Styling & Themes',
    title: 'Slots, CSS Tokens & Data Attributes',
    summary:
      'Complete reference for all 24 semantic slots (MPlayerSlot), 15 CSS custom property tokens (--mp-*), and live data-* state attributes.',
    sections: [
      {
        id: 'slots',
        title: 'Semantic Slots (MPlayerSlot)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every slot key can be targeted via classNames, slotProps, or inside defineTheme(). Under the hood, each slot maps to a stable data-mp-* attribute in the DOM.',
          },
          {
            type: 'table',
            columns: [
              { key: 'slot', label: 'Slot Key', mono: true },
              { key: 'attr', label: 'DOM Attribute', mono: true },
              { key: 'role', label: 'Element Purpose' },
            ],
            rows: [
              { slot: 'root', attr: 'Container root', role: 'Outer player wrapper (holds data-* states and --mp-* tokens)' },
              { slot: 'media', attr: '[data-mp-media]', role: 'Wrapper around the native <video> or <audio> element' },
              { slot: 'poster', attr: '[data-mp-poster]', role: 'Click-to-play poster overlay before first play' },
              { slot: 'centerPlay', attr: '[data-mp-center-play]', role: 'Center floating play button overlay' },
              { slot: 'loader', attr: '[data-mp-loader]', role: 'Buffering spinner indicator' },
              { slot: 'subtitles', attr: '[data-mp-subtitles]', role: 'Custom WebVTT subtitle cue overlay (aria-live="polite")' },
              { slot: 'controls', attr: '[data-mp-controls]', role: 'Main control bar container' },
              { slot: 'playButton', attr: '[data-mp-play]', role: 'Play / Pause toggle button' },
              { slot: 'prevButton', attr: '[data-mp-prev]', role: 'Previous playlist track button' },
              { slot: 'nextButton', attr: '[data-mp-next]', role: 'Next playlist track button' },
              { slot: 'muteButton', attr: '[data-mp-mute]', role: 'Mute / Unmute toggle button' },
              { slot: 'volumeSlider', attr: '[data-mp-volume]', role: 'Pointer-driven ARIA volume slider' },
              { slot: 'progressSlider', attr: '[data-mp-progress]', role: 'Pointer-driven ARIA seek / progress slider' },
              { slot: 'buffered', attr: '[data-mp-buffered]', role: 'Buffered media range bar inside progressSlider' },
              { slot: 'progressFill', attr: '[data-mp-slider-fill]', role: 'Played progress fill bar' },
              { slot: 'progressThumb', attr: '[data-mp-slider-thumb]', role: 'Draggable progress thumb handle' },
              { slot: 'preview', attr: '[data-mp-preview]', role: 'Hover seek preview tooltip (thumbnail + chapter + time)' },
              { slot: 'time', attr: '[data-mp-time]', role: 'Current / duration timecode wrapper' },
              { slot: 'chapterLabel', attr: '[data-mp-chapter-label]', role: 'Active WebVTT chapter title pill' },
              { slot: 'trackTitle', attr: '[data-mp-track-title]', role: 'Active audio track title label' },
              { slot: 'speedButton', attr: '[data-mp-speed]', role: 'Playback rate cycle button (0.5x – 2x)' },
              { slot: 'ccButton', attr: '[data-mp-cc]', role: 'Subtitle track toggle button' },
              { slot: 'pipButton', attr: '[data-mp-pip]', role: 'Picture-in-Picture toggle button' },
              { slot: 'fullscreenButton', attr: '[data-mp-fullscreen]', role: 'Fullscreen toggle button' },
            ],
          },
        ],
      },
      {
        id: 'tokens',
        title: 'CSS Design Tokens (--mp-*)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Pass tokens without the --mp- prefix (e.g. tokens: { accent: "#2563eb" }) or set CSS custom properties directly on .mp-root.',
          },
          {
            type: 'table',
            columns: [
              { key: 'token', label: 'CSS Variable', mono: true },
              { key: 'defaultVal', label: 'Default', mono: true },
              { key: 'usage', label: 'Controls' },
            ],
            rows: [
              { token: '--mp-accent', defaultVal: '#f59e0b', usage: 'Progress fill, active button state, hover accent, focus ring' },
              { token: '--mp-accent-glow', defaultVal: 'rgba(245, 158, 11, 0.35)', usage: 'Progress slider thumb halo glow' },
              { token: '--mp-bg', defaultVal: '#0b0c10', usage: 'Outer player root backdrop color' },
              { token: '--mp-surface', defaultVal: 'rgba(14, 16, 22, 0.84)', usage: 'Control bar / glass pill surface fill' },
              { token: '--mp-surface-hover', defaultVal: 'rgba(255, 255, 255, 0.12)', usage: 'Control button hover background' },
              { token: '--mp-border', defaultVal: 'rgba(255, 255, 255, 0.12)', usage: 'Subtle dividers and pill border stroke' },
              { token: '--mp-text', defaultVal: '#f4f5f7', usage: 'Primary icon and current timecode foreground' },
              { token: '--mp-text-muted', defaultVal: 'rgba(244, 245, 247, 0.62)', usage: 'Secondary timecode and chapter pill color' },
              { token: '--mp-track-bg', defaultVal: 'rgba(255, 255, 255, 0.18)', usage: 'Unplayed slider rail track color' },
              { token: '--mp-buffered-bg', defaultVal: 'rgba(255, 255, 255, 0.36)', usage: 'Buffered media range indicator' },
              { token: '--mp-radius', defaultVal: '12px', usage: 'Outer player border radius' },
              { token: '--mp-control-height', defaultVal: '46px', usage: 'Control bar height (also offsets subtitle overlay bottom)' },
              { token: '--mp-focus-ring', defaultVal: '0 0 0 2px #fff, 0 0 0 4px var(--mp-accent)', usage: 'Keyboard :focus-visible outline shadow' },
              { token: '--mp-font-sans', defaultVal: 'Plus Jakarta Sans, ...', usage: 'UI labels, chapters, and context menu font stack' },
              { token: '--mp-font-mono', defaultVal: 'JetBrains Mono, ...', usage: 'Timecode and playback speed tabular numerals' },
            ],
          },
        ],
      },
      {
        id: 'data-attributes',
        title: 'Live State Attributes (data-*)',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'attr', label: 'Attribute', mono: true },
              { key: 'element', label: 'Applied On', mono: true },
              { key: 'meaning', label: 'When Present / Values' },
            ],
            rows: [
              { attr: 'data-theme', element: 'root', meaning: 'Active theme name (e.g. "basic", "minimal", "none", "ocean-glass")' },
              { attr: 'data-media-type', element: 'root', meaning: '"video" | "audio"' },
              { attr: 'data-playing', element: 'root, playButton', meaning: 'Present while media is actively playing' },
              { attr: 'data-paused', element: 'root', meaning: 'Present while media is paused or idle' },
              { attr: 'data-muted', element: 'root, muteButton', meaning: 'Present when muted === true or volume === 0' },
              { attr: 'data-buffering', element: 'root', meaning: 'Present while waiting for network frames' },
              { attr: 'data-fullscreen', element: 'root, fullscreenButton', meaning: 'Present while in native or CSS fallback fullscreen' },
              { attr: 'data-pip', element: 'root, pipButton', meaning: 'Present while Picture-in-Picture is active' },
              { attr: 'data-active', element: 'root', meaning: 'Present during pointer activity (auto-clears after controlsHideDelay)' },
              { attr: 'data-focus-within', element: 'root', meaning: 'Present while any child control holds keyboard focus' },
              { attr: 'data-has-played', element: 'root', meaning: 'Present once playback has started at least once (hides poster)' },
              { attr: 'data-size', element: 'root', meaning: 'ResizeObserver tier: "sm" (<360px), "md" (360–540px), "lg" (>540px)' },
              { attr: 'data-dragging', element: 'progressSlider, volumeSlider', meaning: 'Present while pointer is actively scrubbing a slider' },
            ],
          },
        ],
      },
    ],
  },

  /* ========================================================================
     5. WEBVTT: SUBTITLES, CHAPTERS & THUMBNAILS
     ======================================================================== */
  {
    slug: 'webvtt',
    group: 'Features & Guides',
    title: 'Subtitles, Chapters & Sprite Thumbnails',
    summary:
      'MPlayer includes a lightweight built-in WebVTT parser for custom-styled subtitle overlays, seek-bar chapter markers, and xywh sprite hover previews.',
    sections: [
      {
        id: 'subtitles',
        title: 'Multi-Track Subtitles',
        blocks: [
          {
            type: 'paragraph',
            text: 'Provide an array of SubtitleTrack objects. MPlayer renders cues in an accessible custom overlay (data-mp-subtitles) that automatically shifts upward when the control bar is visible and respects Container Queries font sizing.',
          },
          {
            type: 'code',
            filename: 'subtitles.ts',
            lang: 'ts',
            code: `const player = new MPlayer('#video', {
  src: '/media/demo.mp4',
  subtitles: [
    { src: '/media/en.vtt', srclang: 'en', label: 'English', default: true },
    { src: '/media/ko.vtt', srclang: 'ko', label: '한국어' },
  ],
});

// Programmatic control
player.setSubtitle(1);     // Switch to Korean
player.setSubtitle(-1);    // Turn off subtitles
player.toggleSubtitles();  // Toggle last active track`,
          },
        ],
      },
      {
        id: 'chapters',
        title: 'Chapters (Array or WebVTT)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Pass either an inline ChapterItem[] array or a URL / raw WebVTT string. Chapter boundary ticks appear directly on the seek slider, and hovering displays the chapter title.',
          },
          {
            type: 'code',
            filename: 'chapters.vtt',
            lang: 'vtt',
            code: `WEBVTT

00:00:00.000 --> 00:00:15.000
Opening Sequence

00:00:15.000 --> 00:00:40.000
Architecture Deep Dive

00:00:40.000 --> 00:01:05.000
Live Demo & Wrap-Up`,
          },
          {
            type: 'code',
            filename: 'chapters-api.ts',
            lang: 'ts',
            code: `player.on('chapterchange', ({ chapter, index }) => {
  console.log(\`Now in chapter #\${index}: \${chapter?.title}\`);
});

player.seekToChapter(1); // Jump to 00:15`,
          },
        ],
      },
      {
        id: 'sprite-thumbnails',
        title: 'Sprite Thumbnails (xywh WebVTT or Custom Resolver)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Supply a WebVTT file whose cue text points to a sprite sheet image using the standard #xywh=x,y,w,h media fragment syntax, or pass a custom ThumbnailResolver callback function.',
          },
          {
            type: 'code',
            filename: 'thumbnails.vtt',
            lang: 'vtt',
            code: `WEBVTT

00:00:00.000 --> 00:00:05.000
sprite.jpg#xywh=0,0,160,90

00:00:05.000 --> 00:00:10.000
sprite.jpg#xywh=160,0,160,90

00:00:10.000 --> 00:00:15.000
sprite.jpg#xywh=320,0,160,90`,
          },
          {
            type: 'code',
            filename: 'custom-resolver.ts',
            lang: 'ts',
            code: `const player = new MPlayer('#video', {
  src: '/media/demo.mp4',
  thumbnails: (timeSeconds) => {
    const index = Math.floor(timeSeconds / 10);
    return {
      start: index * 10,
      end: (index + 1) * 10,
      url: '/media/sprite.jpg',
      x: (index % 5) * 160,
      y: Math.floor(index / 5) * 90,
      w: 160,
      h: 90,
    };
  },
});`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     6. PLAYLISTS & MEDIA SESSION
     ======================================================================== */
  {
    slug: 'playlists-and-media-session',
    group: 'Features & Guides',
    title: 'Playlists & Media Session API',
    summary:
      'Manage multi-track video/audio queues with repeat and shuffle modes, automatically synced with OS-level lock screen and hardware media controls.',
    sections: [
      {
        id: 'playlist-setup',
        title: 'Configuring a Playlist',
        blocks: [
          {
            type: 'paragraph',
            text: 'Each PlaylistItem can carry its own src, poster, subtitles, chapters, thumbnails, and Media Session metadata (title, artist, album, artwork). When a track ends, MPlayer advances automatically according to repeat and shuffle settings.',
          },
          {
            type: 'code',
            filename: 'playlist.ts',
            lang: 'ts',
            code: `const player = new MPlayer('#player', {
  repeat: 'all', // 'none' | 'one' | 'all'
  shuffle: false,
  playlist: [
    {
      id: 'ep-1',
      title: 'Episode 01 — Intro',
      artist: 'MPlayer Studio',
      src: '/media/ep1.mp4',
      poster: '/media/ep1.jpg',
      chapters: '/media/ep1-chapters.vtt',
      artwork: [{ src: '/media/ep1.jpg', sizes: '512x512', type: 'image/jpeg' }],
    },
    {
      id: 'ep-2',
      title: 'Episode 02 — Deep Dive',
      artist: 'MPlayer Studio',
      src: '/media/ep2.mp4',
      poster: '/media/ep2.jpg',
    },
  ],
});

await player.nextTrack();
await player.playTrack(0);
player.setRepeatMode('one');
player.setShuffle(true);`,
          },
        ],
      },
      {
        id: 'media-session',
        title: 'OS Media Session Integration',
        blocks: [
          {
            type: 'paragraph',
            text: 'Enabled by default (mediaSession: true). MPlayer registers play, pause, seekbackward, seekforward, seekto, previoustrack, and nexttrack action handlers with navigator.mediaSession and updates lock-screen position state automatically.',
          },
          {
            type: 'code',
            filename: 'media-session.ts',
            lang: 'ts',
            code: `const audio = new MPlayer('#podcast', {
  src: '/audio/episode-12.mp3',
  mediaSession: {
    title: 'Design Systems for Media',
    artist: 'Frontend Radio',
    album: 'Season 3',
    artwork: [{ src: '/cover-512.png', sizes: '512x512', type: 'image/png' }],
  },
});`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     7. STREAMING (HLS & DASH)
     ======================================================================== */
  {
    slug: 'streaming',
    group: 'Features & Guides',
    title: 'Streaming Adapters (HLS & DASH)',
    summary:
      'Keep your base bundle zero-dependency while lazily loading hls.js or dashjs only when playing adaptive streams — with unified ABR quality switching.',
    sections: [
      {
        id: 'hls-dash',
        title: 'Using Built-in HLS & DASH Adapters',
        blocks: [
          {
            type: 'paragraph',
            text: 'createHlsAdapter() automatically uses Safari native HLS when supported (unless preferHlsJs: true is set) and falls back to lazily importing hls.js. createDashAdapter() handles .mpd manifests via dashjs.',
          },
          {
            type: 'code',
            filename: 'streaming.ts',
            lang: 'ts',
            code: `import { MPlayer, createHlsAdapter, createDashAdapter } from '@dohoons/mplayer';

const player = new MPlayer('#stream', {
  src: 'https://example.com/live/master.m3u8',
  adapters: [
    createHlsAdapter({
      Hls: () => import('hls.js').then((m) => m.default),
      // preferHlsJs: true,
    }),
    createDashAdapter({
      dashjs: () => import('dashjs'),
    }),
  ],
});

player.on('qualitieschange', ({ qualities }) => {
  // e.g. [{ id: -1, label: 'Auto' }, { id: 0, label: '480p' }, { id: 1, label: '1080p' }]
  console.log('Available qualities:', qualities);
});

// Switch ABR level programmatically (-1 = Auto)
player.setQuality(1);`,
          },
        ],
      },
      {
        id: 'custom-adapter',
        title: 'Writing a Custom SourceAdapter',
        blocks: [
          {
            type: 'paragraph',
            text: 'Implement the 4-method SourceAdapter interface to integrate Shaka Player, WebRTC, or DRM-authenticated streams.',
          },
          {
            type: 'code',
            filename: 'shaka-adapter.ts',
            lang: 'ts',
            code: `import type { SourceAdapter } from '@dohoons/mplayer';

export function createCustomAdapter(): SourceAdapter {
  let controller: AbortController | null = null;

  return {
    name: 'custom-stream',
    canPlay(src) {
      return src.endsWith('.custom');
    },
    async attach(media, src) {
      controller = new AbortController();
      media.src = src;
    },
    detach() {
      controller?.abort();
      controller = null;
    },
  };
}`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     8. KEYBOARD, CONTEXT MENU & ACCESSIBILITY
     ======================================================================== */
  {
    slug: 'keyboard-and-context-menu',
    group: 'Features & Guides',
    title: 'Keyboard, Context Menu & A11y',
    summary:
      'Focus-scoped keyboard shortcuts that never hijack page inputs, customizable nested right-click menus, and complete ARIA semantics.',
    sections: [
      {
        id: 'shortcuts',
        title: 'Keyboard Shortcuts',
        blocks: [
          {
            type: 'paragraph',
            text: 'Shortcuts only fire when the player root (or one of its controls) has focus, so typing inside forms elsewhere on the page is never intercepted. Customize step sizes via keyboard: { seekStep: 5, seekStepLarge: 10, volumeStep: 0.05 } or disable with keyboard: false.',
          },
          {
            type: 'table',
            columns: [
              { key: 'key', label: 'Key', mono: true },
              { key: 'action', label: 'Action' },
            ],
            rows: [
              { key: 'Space / K', action: 'Play / Pause' },
              { key: '← / →', action: 'Seek backward / forward (default ±5s)' },
              { key: 'J / L', action: 'Large seek backward / forward (default ±10s)' },
              { key: '↑ / ↓', action: 'Volume up / down (default ±5%)' },
              { key: 'M', action: 'Toggle mute' },
              { key: 'F', action: 'Toggle fullscreen' },
              { key: 'P', action: 'Toggle Picture-in-Picture' },
              { key: 'C', action: 'Toggle subtitles' },
              { key: '0 – 9', action: 'Jump to 0% – 90% of duration' },
            ],
          },
        ],
      },
      {
        id: 'context-menu',
        title: 'Custom Right-Click Context Menu',
        blocks: [
          {
            type: 'paragraph',
            text: 'By default (contextMenu: true), right-clicking the player shows playback speed, loop, PiP, quality levels, and copy timestamp actions. Pass a ContextMenuItem[] array to replace it with your own nested menu.',
          },
          {
            type: 'code',
            filename: 'context-menu.ts',
            lang: 'ts',
            code: `const player = new MPlayer('#video', {
  src: '/media/demo.mp4',
  contextMenu: [
    {
      label: 'Copy current time',
      shortcut: '⌘C',
      action: (p) => navigator.clipboard.writeText(String(Math.floor(p.currentTime))),
    },
    { divider: true },
    {
      label: 'Playback Speed',
      children: [
        { label: '0.75x', action: (p) => { p.playbackRate = 0.75; } },
        { label: '1.0x (Normal)', checked: true, action: (p) => { p.playbackRate = 1; } },
        { label: '1.5x', action: (p) => { p.playbackRate = 1.5; } },
      ],
    },
  ],
});`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     9. REACT COMPONENT & HOOK
     ======================================================================== */
  {
    slug: 'react-component',
    group: 'React',
    title: '<MPlayer /> & useMPlayer()',
    summary:
      'Declarative React 18/19 component with reactive prop syncing, imperative ref handle, and a low-level hook for custom media elements.',
    sections: [
      {
        id: 'component-props',
        title: '<MPlayer /> Props',
        blocks: [
          {
            type: 'paragraph',
            text: '<MPlayer /> accepts all MPlayerOptions (except events and container) plus type ("video" | "audio"), className, style, and camelCase React event props. Updating theme, tokens, classNames, slotProps, volume, muted, playbackRate, loop, repeat, shuffle, or src updates the live instance without remounting.',
          },
          {
            type: 'table',
            columns: [
              { key: 'prop', label: 'Prop', mono: true },
              { key: 'type', label: 'Type', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { prop: 'type', type: "'video' | 'audio'", desc: 'Renders <video> (default) or <audio> element' },
              { prop: 'theme', type: 'ThemeInput', desc: "Built-in ('basic' | 'minimal' | 'none') or defineTheme() object" },
              { prop: 'tokens / classNames / slotProps', type: 'Object', desc: 'Reactive design tokens, slot classNames, and { className, style } props' },
              { prop: 'onReady / onPlay / onPause / onEnded', type: 'Callback', desc: 'Lifecycle and playback event handlers' },
              { prop: 'onTimeUpdate / onVolumeChange / onRateChange / onError', type: 'Callback', desc: 'Native HTMLMediaElement event handlers' },
              { prop: 'onThemeChange / onResize', type: 'Callback', desc: 'UI theme transition and ResizeObserver tier updates' },
              { prop: 'onChapterChange / onChaptersLoaded', type: 'Callback', desc: 'WebVTT chapter events' },
              { prop: 'onTrackChange / onPlaylistChange', type: 'Callback', desc: 'Playlist navigation & queue mutation events' },
              { prop: 'onSubtitleChange / onQualityChange / onQualitiesChange', type: 'Callback', desc: 'Subtitles and HLS/DASH ABR quality events' },
              { prop: 'onFullscreenChange / onPiPChange', type: 'Callback', desc: 'Fullscreen and Picture-in-Picture transitions' },
            ],
          },
        ],
      },
      {
        id: 'ref-handle',
        title: 'Imperative Ref (MPlayerHandle)',
        blocks: [
          {
            type: 'code',
            filename: 'RefExample.tsx',
            lang: 'tsx',
            code: `import { useRef } from 'react';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';

export function ControlledVideo() {
  const ref = useRef<MPlayerHandle>(null);

  return (
    <>
      <MPlayer ref={ref} src="/media/demo.mp4" theme="basic" />
      <button onClick={() => void ref.current?.togglePlay()}>Toggle Play</button>
      <button onClick={() => ref.current?.seek(30)}>Jump to 0:30</button>
      {/* Full Core MPlayer instance is always available via ref.current?.player */}
      <button onClick={() => void ref.current?.player?.togglePiP()}>PiP</button>
    </>
  );
}`,
          },
        ],
      },
      {
        id: 'use-mplayer',
        title: 'useMPlayer() Hook',
        blocks: [
          {
            type: 'paragraph',
            text: 'Attach MPlayer directly to your own <video> or <audio> element when you need custom element attributes (such as crossOrigin, disableRemotePlayback, or custom <source> children).',
          },
          {
            type: 'code',
            filename: 'CustomAudio.tsx',
            lang: 'tsx',
            code: `import { useMPlayer } from '@dohoons/mplayer-react';
import '@dohoons/mplayer/themes/minimal.css';

export function PodcastPlayer({ url }: { url: string }) {
  const { mediaRef, player } = useMPlayer<HTMLAudioElement>({
    theme: 'minimal',
    src: url,
  });

  return (
    <div>
      <audio ref={mediaRef} crossOrigin="anonymous" />
      <button onClick={() => player?.seekBy(15)}>+15s</button>
    </div>
  );
}`,
          },
        ],
      },
    ],
  },

  /* ========================================================================
     10. REACT HEADLESS PRIMITIVES
     ======================================================================== */
  {
    slug: 'react-primitives',
    group: 'React',
    title: 'Headless Primitives (<MPlayer.Root>)',
    summary:
      'Compose completely custom React player UIs with Radix-style compound components while keeping MPlayer keyboard shortcuts, ARIA roles, pointer sliders, and media wiring.',
    sections: [
      {
        id: 'primitives-overview',
        title: 'Composable Primitives Example',
        blocks: [
          {
            type: 'paragraph',
            text: 'No MPlayer CSS import is required. Every primitive forwards standard HTML/button/video props (className, style, {...stylex.props()}, MUI styled()) and syncs live state via both data-* attributes and render-prop children.',
          },
          {
            type: 'code',
            filename: 'HeadlessPlayer.tsx',
            lang: 'tsx',
            code: `import { MPlayer, useMPlayerContext } from '@dohoons/mplayer-react';

function StatusBadge() {
  const { playing, muted } = useMPlayerContext();
  return <span>{playing ? 'LIVE' : 'PAUSED'} {muted ? '· MUTED' : ''}</span>;
}

export function HeadlessPlayer() {
  return (
    <MPlayer.Root src="/media/demo.mp4" className="relative rounded-2xl overflow-hidden bg-black">
      <MPlayer.Video className="w-full aspect-video block" />
      <MPlayer.Poster className="absolute inset-0 bg-cover bg-center" />
      <MPlayer.Subtitles className="absolute inset-x-0 bottom-16 text-center text-white" />

      <MPlayer.Controls className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-black/75 p-3 text-white">
        <MPlayer.PlayButton className="px-3 py-1.5 rounded-lg bg-white text-black">
          {({ playing }) => (playing ? 'Pause' : 'Play')}
        </MPlayer.PlayButton>

        <MPlayer.SeekSlider
          className="flex-1 h-5 flex items-center cursor-pointer"
          railClassName="h-1.5 rounded-full bg-white/25"
          bufferedClassName="rounded-full bg-white/40"
          fillClassName="rounded-full bg-sky-400"
          thumbClassName="size-3.5 rounded-full bg-white -translate-x-1/2 -translate-y-1/2"
        />

        <MPlayer.Time className="font-mono text-xs" />
        <StatusBadge />

        <MPlayer.MuteButton className="px-2 py-1 rounded bg-white/10">
          {({ muted }) => (muted ? 'Unmute' : 'Mute')}
        </MPlayer.MuteButton>

        <MPlayer.FullscreenButton className="px-2 py-1 rounded bg-white/10">
          {({ fullscreen }) => (fullscreen ? 'Exit' : 'Full')}
        </MPlayer.FullscreenButton>
      </MPlayer.Controls>
    </MPlayer.Root>
  );
}`,
          },
        ],
      },
      {
        id: 'primitives-reference',
        title: 'All 18 Primitive Components',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'comp', label: 'Component', mono: true },
              { key: 'props', label: 'Special Props / Render State', mono: true },
              { key: 'desc', label: 'Behavior' },
            ],
            rows: [
              { comp: 'MPlayer.Root', props: 'MPlayerOptions + div props', desc: 'Provides MPlayerContext, mounts Core instance onto its container, syncs data-* states' },
              { comp: 'MPlayer.Video', props: '<video> props', desc: 'Registers the native <video> element with Root' },
              { comp: 'MPlayer.Audio', props: '<audio> props', desc: 'Registers the native <audio> element with Root' },
              { comp: 'MPlayer.Poster', props: 'div props', desc: 'Poster overlay slot (auto-hidden once playback starts)' },
              { comp: 'MPlayer.Subtitles', props: 'div props', desc: 'Accessible WebVTT subtitle cue overlay (aria-live="polite")' },
              { comp: 'MPlayer.Controls', props: 'div props', desc: 'Control bar container slot' },
              { comp: 'MPlayer.PlayButton', props: '({ playing }) => ReactNode', desc: 'Play/Pause toggle; passing custom children prevents default SVG overwrite' },
              { comp: 'MPlayer.MuteButton', props: '({ muted }) => ReactNode', desc: 'Mute/Unmute toggle with live muted render state' },
              { comp: 'MPlayer.FullscreenButton', props: '({ fullscreen }) => ReactNode', desc: 'Fullscreen toggle with live fullscreen render state' },
              { comp: 'MPlayer.PiPButton', props: 'button props', desc: 'Picture-in-Picture toggle (auto-hidden if browser unsupported)' },
              { comp: 'MPlayer.PrevButton / NextButton', props: 'button props', desc: 'Playlist previous / next track buttons' },
              { comp: 'MPlayer.SpeedButton', props: 'button props', desc: 'Cycles through playbackRates (defaults to "1x")' },
              { comp: 'MPlayer.SubtitlesButton', props: 'button props', desc: 'Toggles active subtitle track (defaults to "CC")' },
              { comp: 'MPlayer.SeekSlider', props: 'rail / fill / thumb / bufferedClassName', desc: 'Full Pointer Events + keyboard ARIA seek slider with chapter markers' },
              { comp: 'MPlayer.VolumeSlider', props: 'rail / fill / thumbClassName', desc: 'Full Pointer Events + keyboard ARIA volume slider' },
              { comp: 'MPlayer.Time', props: 'div props (optional children)', desc: 'Auto-synced currentTime / duration display' },
              { comp: 'MPlayer.ChapterLabel', props: 'span props', desc: 'Displays the active WebVTT chapter title' },
            ],
          },
        ],
      },
    ],
  },

  /* ========================================================================
     11. CORE API — OPTIONS
     ======================================================================== */
  {
    slug: 'api-options',
    group: 'Core API Reference',
    title: 'Options (MPlayerOptions)',
    summary:
      'Every configuration option accepted by new MPlayer(target, options), useMPlayer(options), <MPlayer {...options} />, and <MPlayer.Root {...options}>.',
    sections: [
      {
        id: 'styling-options',
        title: 'Styling & Layout Options',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'name', label: 'Option', mono: true },
              { key: 'type', label: 'Type', mono: true },
              { key: 'def', label: 'Default', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { name: 'theme', type: 'BuiltInThemeName | string | ThemeDefinition', def: "'basic'", desc: "Built-in theme ('basic', 'minimal', 'none'), registered name, or defineTheme() object" },
              { name: 'tokens', type: 'Record<string, string>', def: 'undefined', desc: 'CSS custom property (--mp-*) token overrides' },
              { name: 'classNames', type: 'Partial<Record<MPlayerSlot, string>>', def: 'undefined', desc: 'Custom class names applied to semantic slots' },
              { name: 'slotProps', type: 'Partial<Record<MPlayerSlot, SlotStyleProps>>', def: 'undefined', desc: 'Custom { className, style } applied to semantic slots (ideal for StyleX)' },
              { name: 'aspectRatio', type: 'string', def: 'undefined', desc: 'CSS aspect-ratio applied to the container (e.g. "16 / 9")' },
              { name: 'flexible', type: 'boolean', def: 'false', desc: 'Fill parent element via position: absolute; inset: 0' },
              { name: 'width / height', type: 'string | number', def: 'undefined', desc: 'Explicit container width / height (numbers treated as px)' },
              { name: 'controlsHideDelay', type: 'number', def: '2400', desc: 'Milliseconds of pointer inactivity before data-active clears during video playback' },
              { name: 'container', type: 'HTMLElement', def: 'undefined', desc: 'Bind directly to an existing container DOM node without wrapping (used by React Primitives)' },
            ],
          },
        ],
      },
      {
        id: 'media-options',
        title: 'Media & Playback Options',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'name', label: 'Option', mono: true },
              { key: 'type', label: 'Type', mono: true },
              { key: 'def', label: 'Default', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { name: 'src', type: 'string | SourceItem[]', def: 'undefined', desc: 'Single media URL or multi-source list with optional MIME type' },
              { name: 'poster', type: 'string', def: 'undefined', desc: 'Poster image URL displayed before first play (video)' },
              { name: 'autoplay', type: 'boolean', def: 'false', desc: 'Request automatic playback on load (subject to browser autoplay policies)' },
              { name: 'loop', type: 'boolean', def: 'false', desc: 'Loop current media track' },
              { name: 'muted', type: 'boolean', def: 'false', desc: 'Initial muted state' },
              { name: 'volume', type: 'number', def: '1', desc: 'Initial volume level from 0 to 1' },
              { name: 'currentTime', type: 'number', def: '0', desc: 'Initial start timestamp in seconds' },
              { name: 'playbackRate', type: 'number', def: '1', desc: 'Initial playback speed multiplier' },
              { name: 'playbackRates', type: 'number[]', def: '[0.5, 0.75, 1, 1.25, 1.5, 2]', desc: 'Speed options cycled by the speed button and shown in context menu' },
              { name: 'preload', type: "'none' | 'metadata' | 'auto'", def: "'metadata'", desc: 'HTMLMediaElement preload hint' },
              { name: 'playsInline', type: 'boolean', def: 'true', desc: 'Sets playsinline attribute for inline playback on iOS Safari' },
            ],
          },
        ],
      },
      {
        id: 'feature-options',
        title: 'Features, Streaming & Interaction Options',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'name', label: 'Option', mono: true },
              { key: 'type', label: 'Type', mono: true },
              { key: 'def', label: 'Default', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { name: 'subtitles', type: 'SubtitleTrack[]', def: '[]', desc: 'WebVTT subtitle/caption tracks' },
              { name: 'chapters', type: 'ChapterItem[] | string', def: 'undefined', desc: 'Chapter objects or WebVTT URL / raw text' },
              { name: 'thumbnails', type: 'string | ThumbnailResolver', def: 'undefined', desc: 'WebVTT xywh sprite URL or custom thumbnail resolver function' },
              { name: 'playlist', type: 'PlaylistItem[]', def: '[]', desc: 'Multi-track playlist queue' },
              { name: 'initialTrackIndex', type: 'number', def: '0', desc: 'Starting track index when playlist is provided' },
              { name: 'repeat', type: "'none' | 'one' | 'all'", def: "'none'", desc: 'Playlist repeat mode' },
              { name: 'shuffle', type: 'boolean', def: 'false', desc: 'Enable shuffled playlist navigation' },
              { name: 'adapters', type: 'SourceAdapter[]', def: '[]', desc: 'Streaming adapter chain (HLS, DASH, custom)' },
              { name: 'mediaSession', type: 'boolean | MediaMetadataConfig', def: 'true', desc: 'OS Media Session API integration and track metadata' },
              { name: 'keyboard', type: 'boolean | KeyboardConfig', def: 'true', desc: 'Focus-scoped keyboard shortcuts and step configuration' },
              { name: 'contextMenu', type: 'boolean | ContextMenuItem[]', def: 'true', desc: 'Built-in right-click menu or custom nested ContextMenuItem[]' },
              { name: 'events', type: 'Partial<Record<Event, Handler>>', def: 'undefined', desc: 'Initial event listeners attached immediately during construction' },
            ],
          },
        ],
      },
    ],
  },

  /* ========================================================================
     12. CORE API — PROPERTIES & METHODS
     ======================================================================== */
  {
    slug: 'api-methods',
    group: 'Core API Reference',
    title: 'Properties & Methods (IMPlayer)',
    summary:
      'Complete reference for reactive getters/setters and chainable methods on the MPlayer instance.',
    sections: [
      {
        id: 'properties',
        title: 'Properties & Getters / Setters',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'prop', label: 'Property', mono: true },
              { key: 'type', label: 'Type', mono: true },
              { key: 'access', label: 'Access', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { prop: 'el', type: 'HTMLMediaElement', access: 'readonly', desc: 'Underlying native <video> or <audio> element' },
              { prop: 'container', type: 'HTMLElement | null', access: 'readonly', desc: 'Root player container element' },
              { prop: 'mediaType / isVideo', type: "'video' | 'audio' / boolean", access: 'readonly', desc: 'Detected media element type' },
              { prop: 'isDestroyed', type: 'boolean', access: 'readonly', desc: 'True after destroy() has been called' },
              { prop: 'paused / duration / bufferedPercent', type: 'boolean / number / number', access: 'readonly', desc: 'Current playback state, total duration (s), and buffered percentage (0–100)' },
              { prop: 'isFullscreen / isPiP', type: 'boolean', access: 'readonly', desc: 'Active Fullscreen and Picture-in-Picture states' },
              { prop: 'playbackRates', type: 'number[]', access: 'readonly', desc: 'Configured speed list' },
              { prop: 'src', type: 'string', access: 'get / set', desc: 'Current media source URL' },
              { prop: 'currentTime', type: 'number', access: 'get / set', desc: 'Current playback position in seconds' },
              { prop: 'volume', type: 'number', access: 'get / set', desc: 'Volume level clamped between 0 and 1' },
              { prop: 'muted', type: 'boolean', access: 'get / set', desc: 'Muted state' },
              { prop: 'playbackRate', type: 'number', access: 'get / set', desc: 'Active playback speed multiplier' },
              { prop: 'loop', type: 'boolean', access: 'get / set', desc: 'Single-track loop state' },
            ],
          },
        ],
      },
      {
        id: 'playback-methods',
        title: 'Playback, Fullscreen & PiP Methods',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'sig', label: 'Signature', mono: true },
              { key: 'ret', label: 'Returns', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { sig: 'play() / pause() / togglePlay()', ret: 'Promise<void> | this', desc: 'Start, pause, or toggle playback' },
              { sig: 'stop()', ret: 'this', desc: 'Pause playback and reset currentTime to 0' },
              { sig: 'seek(seconds) / seekBy(deltaSeconds)', ret: 'this', desc: 'Seek to an absolute or relative timestamp (clamped to duration)' },
              { sig: 'toggleMute()', ret: 'this', desc: 'Toggle mute state (restores last non-zero volume)' },
              { sig: 'enterFullscreen() / exitFullscreen() / toggleFullscreen()', ret: 'Promise<void>', desc: 'Native Fullscreen API with iOS and CSS fixed-position fallback' },
              { sig: 'enterPiP() / exitPiP() / togglePiP()', ret: 'Promise<void>', desc: 'Enter, exit, or toggle Picture-in-Picture (video only)' },
              { sig: 'setSource(src, metadata?)', ret: 'Promise<void>', desc: 'Load a new source through adapter matching and update Media Session metadata' },
              { sig: 'destroy()', ret: 'void', desc: 'Abort all listeners, detach adapters, remove wrapper, and restore original DOM element' },
            ],
          },
        ],
      },
      {
        id: 'styling-methods',
        title: 'Theming & Dynamic Styling Methods',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'sig', label: 'Signature', mono: true },
              { key: 'ret', label: 'Returns', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { sig: 'setTheme(theme: ThemeInput)', ret: 'this', desc: 'Hot-swap active theme at runtime without reloading media' },
              { sig: 'setTokens(tokens: MPlayerTokens)', ret: 'this', desc: 'Apply or update --mp-* CSS custom properties on the container' },
              { sig: 'setClassNames(map: MPlayerClassNames)', ret: 'this', desc: 'Replace custom per-slot class names (auto-cleans previous classes)' },
              { sig: 'setSlotProps(map: MPlayerSlotProps)', ret: 'this', desc: 'Replace per-slot { className, style } objects (auto-cleans previous styles)' },
            ],
          },
        ],
      },
      {
        id: 'feature-methods',
        title: 'Subtitles, Chapters, Playlist, Quality & Events',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'sig', label: 'Signature', mono: true },
              { key: 'ret', label: 'Returns', mono: true },
              { key: 'desc', label: 'Description' },
            ],
            rows: [
              { sig: 'getSubtitles() / getActiveSubtitleIndex()', ret: 'SubtitleTrack[] / number', desc: 'Inspect loaded subtitle tracks and active index (-1 if off)' },
              { sig: 'setSubtitle(index) / toggleSubtitles()', ret: 'this', desc: 'Activate track by index (-1 disables) or toggle subtitles' },
              { sig: 'getChapters() / getCurrentChapter() / seekToChapter(idx)', ret: 'ChapterItem[] / ChapterItem | null / this', desc: 'Inspect parsed chapters or jump to a chapter start time' },
              { sig: 'getPlaylist() / getCurrentTrackIndex()', ret: 'PlaylistItem[] / number', desc: 'Inspect playlist queue and active track index' },
              { sig: 'setPlaylist(items, startIndex?) / addTrack(item) / removeTrack(idx)', ret: 'Promise<void> | this', desc: 'Replace or mutate playlist tracks' },
              { sig: 'playTrack(idx) / nextTrack() / prevTrack()', ret: 'Promise<void>', desc: 'Load and play a specific, next, or previous track' },
              { sig: 'getRepeatMode() / setRepeatMode(mode) / isShuffle() / setShuffle(on)', ret: 'RepeatMode | boolean | this', desc: 'Read or update repeat ("none" | "one" | "all") and shuffle states' },
              { sig: 'getQualities() / getCurrentQuality() / setQuality(id)', ret: 'QualityLevel[] | string | number | null | this', desc: 'Inspect and control ABR quality levels exposed by active streaming adapter' },
              { sig: 'on(evt, fn) / once(evt, fn) / off(evt, fn?)', ret: '() => void | this', desc: 'Type-safe event subscription (on & once return an unsubscribe function)' },
            ],
          },
        ],
      },
    ],
  },

  /* ========================================================================
     13. CORE API — EVENTS
     ======================================================================== */
  {
    slug: 'api-events',
    group: 'Core API Reference',
    title: 'Events (MPlayerEventMap)',
    summary:
      'Strongly typed event bus forwarding all 22 native HTMLMediaElement events plus 16 extended MPlayer lifecycle, UI, playlist, chapter, subtitle, and streaming events.',
    sections: [
      {
        id: 'extended-events',
        title: 'Extended MPlayer Events',
        blocks: [
          {
            type: 'table',
            columns: [
              { key: 'name', label: 'Event Name', mono: true },
              { key: 'payload', label: 'Payload Type', mono: true },
              { key: 'desc', label: 'When Fired' },
            ],
            rows: [
              { name: 'ready', payload: '{ player: IMPlayer }', desc: 'Fired after container mount, theme init, and initial bindings complete' },
              { name: 'destroy', payload: '{ player: IMPlayer }', desc: 'Fired immediately before listeners and DOM wrapper are torn down' },
              { name: 'themechange', payload: '{ theme: string }', desc: 'Active theme changed via setTheme()' },
              { name: 'resize', payload: '{ width: number; height: number; tier: "sm" | "md" | "lg" }', desc: 'Container dimensions updated via ResizeObserver' },
              { name: 'fullscreenchange', payload: '{ isFullscreen: boolean }', desc: 'Entered or exited fullscreen (native or CSS fallback)' },
              { name: 'pipchange', payload: '{ isPiP: boolean }', desc: 'Entered or exited Picture-in-Picture' },
              { name: 'chaptersloaded', payload: '{ chapters: ChapterItem[] }', desc: 'WebVTT or inline chapter list finished loading' },
              { name: 'chapterchange', payload: '{ chapter: ChapterItem | null; index: number }', desc: 'Playback crossed into a different chapter range' },
              { name: 'subtitlechange', payload: '{ track: SubtitleTrack | null; index: number }', desc: 'Active subtitle track switched or turned off (index = -1)' },
              { name: 'trackchange', payload: '{ item: PlaylistItem; index: number }', desc: 'Active playlist track changed' },
              { name: 'playlistchange', payload: '{ items: PlaylistItem[]; index: number }', desc: 'Playlist items replaced, added, or removed' },
              { name: 'repeatmodechange', payload: '{ mode: "none" | "one" | "all" }', desc: 'Repeat mode changed' },
              { name: 'shufflechange', payload: '{ shuffle: boolean }', desc: 'Shuffle state toggled' },
              { name: 'qualitieschange', payload: '{ qualities: QualityLevel[] }', desc: 'HLS/DASH adapter discovered available ABR quality levels' },
              { name: 'qualitychange', payload: '{ quality: QualityLevel | null; id: string | number }', desc: 'Active ABR quality level switched' },
              { name: 'contextmenu', payload: '{ event: MouseEvent }', desc: 'Custom context menu opened via right-click' },
            ],
          },
        ],
      },
      {
        id: 'native-events',
        title: 'Forwarded Native HTMLMediaElement Events (22)',
        blocks: [
          {
            type: 'paragraph',
            text: 'All 22 standard HTMLMediaElement events are forwarded through player.on() with full TypeScript types (payload: Event):',
          },
          {
            type: 'code',
            filename: 'native-events.ts',
            lang: 'ts',
            code: `// All 22 native events supported by player.on(event, handler):
type NativeMediaEvents =
  | 'abort' | 'canplay' | 'canplaythrough' | 'durationchange'
  | 'emptied' | 'ended' | 'error' | 'loadeddata'
  | 'loadedmetadata' | 'loadstart' | 'pause' | 'play'
  | 'playing' | 'progress' | 'ratechange' | 'seeked'
  | 'seeking' | 'stalled' | 'suspend' | 'timeupdate'
  | 'volumechange' | 'waiting';

const unsubscribe = player.on('timeupdate', () => {
  console.log(player.currentTime, '/', player.duration);
});

// Clean up when no longer needed
unsubscribe();`,
          },
        ],
      },
    ],
  },
];

export function getDocPage(slug: string): DocPage {
  return DOC_PAGES.find((p) => p.slug === slug) ?? DOC_PAGES[0]!;
}

export function getAdjacentDocPages(slug: string): {
  prev: DocPage | null;
  next: DocPage | null;
} {
  const idx = DOC_PAGES.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: DOC_PAGES[1] ?? null };
  return {
    prev: idx > 0 ? DOC_PAGES[idx - 1]! : null,
    next: idx < DOC_PAGES.length - 1 ? DOC_PAGES[idx + 1]! : null,
  };
}
