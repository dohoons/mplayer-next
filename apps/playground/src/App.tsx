import {
  MPlayer as VanillaMPlayer,
  formatTime,
  type ChapterItem,
  type PlaylistItem,
  type RepeatMode,
  type SizeTier,
  type ThemeInput,
  type ThumbnailCue,
} from '@dohoons/mplayer';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CodeTabs } from './components/CodeTabs';
import { DocsShell } from './components/DocsShell';
import { TopNav } from './components/TopNav';
import { oceanGlassTheme, studioTapeTheme } from './custom-themes';
import { FEATURES, HERO_STATS } from './data/docs';

const PLAYLIST: PlaylistItem[] = [
  {
    id: 'bbb-hd',
    title: 'Big Buck Bunny — Open Movie Sample',
    artist: 'Blender Foundation',
    album: 'MPlayer Showcase',
    src: [
      { src: './media/VfE_html5.mp4', type: 'video/mp4' },
      { src: './media/VfE.webm', type: 'video/webm' },
    ],
    poster: './media/poster.png',
    subtitles: [
      { src: './media/subtitles-en.vtt', srclang: 'en', label: 'English', default: true },
      { src: './media/subtitles-ko.vtt', srclang: 'ko', label: '한국어' },
    ],
    chapters: './media/chapters.vtt',
    thumbnails: (time: number): ThumbnailCue => ({
      start: Math.floor(time),
      end: Math.floor(time) + 1,
      url: time > 25 ? './media/big-buck-bunny_poster.png' : './media/poster.png',
    }),
  },
  {
    id: 'bbb-alt',
    title: 'Big Buck Bunny — Director Cut Loop',
    artist: 'Peach Open Movie',
    album: 'MPlayer Showcase',
    src: './media/VfE_html5.mp4',
    poster: './media/big-buck-bunny_poster.png',
    subtitles: [{ src: './media/subtitles-en.vtt', srclang: 'en', label: 'English', default: true }],
    chapters: [
      { start: 0, end: 18, title: 'Intro Sequence' },
      { start: 18, end: 40, title: 'Woodland Chase' },
      { start: 40, end: 60, title: 'Credits' },
    ],
    thumbnails: (time: number): ThumbnailCue => ({
      start: Math.floor(time),
      end: Math.floor(time) + 1,
      url: './media/big-buck-bunny_poster.png',
    }),
  },
];

const THEME_PRESETS: Array<{ id: string; label: string; value: ThemeInput }> = [
  { id: 'basic', label: 'basic', value: 'basic' },
  { id: 'minimal', label: 'minimal', value: 'minimal' },
  { id: 'ocean-glass', label: 'ocean-glass', value: oceanGlassTheme },
  { id: 'studio-tape', label: 'studio-tape', value: studioTapeTheme },
];

const ACCENTS = [
  { name: 'Cobalt', hex: '#2563eb', glow: 'rgba(37, 99, 235, 0.4)' },
  { name: 'Coral', hex: '#f43f5e', glow: 'rgba(244, 63, 94, 0.4)' },
  { name: 'Amber', hex: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' },
  { name: 'Teal', hex: '#0d9488', glow: 'rgba(13, 148, 136, 0.4)' },
  { name: 'Slate', hex: '#e2e8f0', glow: 'rgba(226, 232, 240, 0.35)' },
];

const INSTALL_COMMANDS = {
  npm: 'npm install @dohoons/mplayer @dohoons/mplayer-react',
  pnpm: 'pnpm add @dohoons/mplayer @dohoons/mplayer-react',
  yarn: 'yarn add @dohoons/mplayer @dohoons/mplayer-react',
  bun: 'bun add @dohoons/mplayer @dohoons/mplayer-react',
} as const;

type PackageManager = keyof typeof INSTALL_COMMANDS;

interface LogEntry {
  id: number;
  time: string;
  event: string;
  detail: string;
}

let globalLogId = 0;

const FEATURE_DOC_LINKS: Record<string, string> = {
  THEMES: 'themes',
  'ANY CSS': 'css-frameworks',
  PRIMITIVES: 'react-primitives',
  WEBVTT: 'webvtt',
  STREAMING: 'streaming',
  CORE: 'getting-started',
};

const DOC_DIRECTORY_CARDS = [
  {
    badge: 'START',
    title: 'Getting Started',
    slug: 'getting-started',
    desc: 'Package installation, @layer CSS bundle options, and Vanilla / React quick start.',
    links: [
      { label: 'Installation & CSS', slug: 'getting-started' },
      { label: 'Keyboard & Context Menu', slug: 'keyboard-and-context-menu' },
    ],
  },
  {
    badge: 'THEMES',
    title: 'Themes & defineTheme()',
    slug: 'themes',
    desc: 'Built-in themes, zero-HTML theme authoring, custom layouts, and 3rd-party packages.',
    links: [
      { label: 'Theme System Guide', slug: 'themes' },
      { label: 'Slots, Tokens & data-*', slug: 'slots-and-tokens' },
    ],
  },
  {
    badge: 'CSS SYSTEMS',
    title: 'Tailwind, StyleX, Emotion & MUI',
    slug: 'css-frameworks',
    desc: 'Copy-paste integration recipes for utility, zero-runtime, and CSS-in-JS systems.',
    links: [
      { label: 'Framework Recipes', slug: 'css-frameworks' },
      { label: 'All 24 Semantic Slots', slug: 'slots-and-tokens' },
    ],
  },
  {
    badge: 'GUIDES',
    title: 'WebVTT, Playlists & Streaming',
    slug: 'webvtt',
    desc: 'Real .vtt subtitle/chapter/xywh sprite formats, Media Session API, HLS & DASH.',
    links: [
      { label: 'Subtitles & Chapters', slug: 'webvtt' },
      { label: 'Playlists & Media Session', slug: 'playlists-and-media-session' },
      { label: 'HLS / DASH Adapters', slug: 'streaming' },
    ],
  },
  {
    badge: 'REACT',
    title: 'React & Headless Primitives',
    slug: 'react-component',
    desc: '<MPlayer /> props, MPlayerHandle ref, useMPlayer() hook, and all 18 <MPlayer.*> primitives.',
    links: [
      { label: '<MPlayer /> & Hook', slug: 'react-component' },
      { label: 'Headless Primitives', slug: 'react-primitives' },
    ],
  },
  {
    badge: 'REFERENCE',
    title: 'Core API Reference',
    slug: 'api-options',
    desc: 'Full TypeScript reference for MPlayerOptions, IMPlayer properties/methods, and 38 events.',
    links: [
      { label: 'Options', slug: 'api-options' },
      { label: 'Properties & Methods', slug: 'api-methods' },
      { label: 'Events (38)', slug: 'api-events' },
    ],
  },
];

type RouteState = { view: 'landing' } | { view: 'docs'; slug: string };

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#/, '');
  if (cleaned === '/docs' || cleaned === '/docs/') {
    return { view: 'docs', slug: 'getting-started' };
  }
  const match = cleaned.match(/^\/docs\/([a-z0-9-]+)\/?$/i);
  if (match && match[1]) {
    return { view: 'docs', slug: match[1] };
  }
  return { view: 'landing' };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateDoc = useCallback((slug: string) => {
    window.location.hash = `#/docs/${slug}`;
    setRoute({ view: 'docs', slug });
  }, []);

  const navigateLanding = useCallback((anchor?: string) => {
    window.location.hash = anchor ? `#${anchor}` : '#/';
    setRoute({ view: 'landing' });
    requestAnimationFrame(() => {
      if (anchor) {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, []);

  if (route.view === 'docs') {
    return (
      <DocsShell
        slug={route.slug}
        onNavigateLanding={navigateLanding}
        onNavigateDoc={navigateDoc}
      />
    );
  }

  return <LandingView onNavigateLanding={navigateLanding} onNavigateDoc={navigateDoc} />;
}

function LandingView({
  onNavigateLanding,
  onNavigateDoc,
}: {
  onNavigateLanding: (anchor?: string) => void;
  onNavigateDoc: (slug: string) => void;
}) {
  const playerRef = useRef<MPlayerHandle>(null);
  const vanillaVideoRef = useRef<HTMLVideoElement | null>(null);

  const [themeId, setThemeId] = useState<string>('basic');
  const [accentIdx, setAccentIdx] = useState(0);
  const [containerWidthPct, setContainerWidthPct] = useState(100);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [activeChapterIdx, setActiveChapterIdx] = useState(-1);
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('none');
  const [shuffle, setShuffle] = useState(false);
  const [sizeTier, setSizeTier] = useState<SizeTier>('lg');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [pkgManager, setPkgManager] = useState<PackageManager>('npm');
  const [copiedInstall, setCopiedInstall] = useState(false);

  const activeTheme = useMemo(
    () => THEME_PRESETS.find((t) => t.id === themeId)?.value ?? 'basic',
    [themeId],
  );

  const pushLog = useCallback((event: string, detail: string) => {
    const now = new Date();
    const stamp = now.toTimeString().slice(0, 8);
    globalLogId += 1;
    const id = globalLogId;
    setLogs((prev) => [{ id, time: stamp, event, detail }, ...prev.slice(0, 12)]);
  }, []);

  const tokens = useMemo(() => {
    const a = ACCENTS[accentIdx]!;
    return { accent: a.hex, 'accent-glow': a.glow };
  }, [accentIdx]);

  useEffect(() => {
    const el = vanillaVideoRef.current;
    if (!el) return;
    const instance = new VanillaMPlayer(el, {
      theme: 'minimal',
      aspectRatio: '16 / 9',
      preload: 'none',
      poster: './media/big-buck-bunny_poster.png',
      src: './media/VfE_html5.mp4',
      chapters: [
        { start: 0, title: 'Opening' },
        { start: 20, title: 'Middle' },
        { start: 42, title: 'Ending' },
      ],
    });
    return () => instance.destroy();
  }, []);

  const installCmd = INSTALL_COMMANDS[pkgManager];

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopiedInstall(true);
      setTimeout(() => setCopiedInstall(false), 1600);
    } catch {
      // Ignore
    }
  };

  const cycleRepeat = () => {
    const order: RepeatMode[] = ['none', 'all', 'one'];
    const next = order[(order.indexOf(repeatMode) + 1) % order.length]!;
    setRepeatMode(next);
    pushLog('repeatmodechange', next);
  };

  return (
    <div className="cg-page">
      {/* Shared Global Top Nav */}
      <TopNav
        active="playground"
        onNavigateLanding={onNavigateLanding}
        onNavigateDoc={onNavigateDoc}
      />

      <div id="top" className="cg-shell">
        {/* Compact Airy Centered Hero */}
        <header className="cg-hero">
          <div className="cg-hero-pill">
            <span className="cg-pulse" />
            v1.1 · TypeScript · Zero Dependencies · @layer + Headless Primitives
          </div>

          <h1>
            Lightweight, Customizable
            <br />
            <span className="cg-gradient-text">Web Media Player</span>
          </h1>

          <p className="cg-subtitle">
            Wraps native <code>&lt;video&gt;</code> and <code>&lt;audio&gt;</code> with zero
            dependencies, shareable <code>defineTheme()</code> themes, and native compatibility with
            Tailwind, Panda, StyleX, Emotion &amp; MUI.
          </p>

          {/* Floating Glass Install Bar */}
          <div className="cg-install-pill">
            <div className="cg-pm-seg" role="tablist" aria-label="Package manager">
              {(['npm', 'pnpm', 'yarn', 'bun'] as const).map((pm) => (
                <button
                  key={pm}
                  type="button"
                  role="tab"
                  aria-selected={pkgManager === pm}
                  className={`cg-pm-btn ${pkgManager === pm ? 'is-active' : ''}`}
                  onClick={() => {
                    setPkgManager(pm);
                    setCopiedInstall(false);
                  }}
                >
                  {pm}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="cg-install-code"
              onClick={() => void copyInstall()}
              title="Copy install command"
            >
              <code>{installCmd}</code>
              <span className="cg-copy-badge">{copiedInstall ? 'Copied ✓' : 'Copy'}</span>
            </button>
          </div>

          <div className="cg-hero-actions">
            <a
              href="#/docs/getting-started"
              className="cg-cta-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigateDoc('getting-started');
              }}
            >
              Read the Docs →
            </a>
            <a
              href="#/docs/api-options"
              className="cg-cta-secondary"
              onClick={(e) => {
                e.preventDefault();
                onNavigateDoc('api-options');
              }}
            >
              API Reference
            </a>
          </div>
        </header>

        {/* ABOVE-THE-FOLD FLOATING GLASS MEDIA SHOWCASE */}
        <section id="showcase" className="cg-showcase">
          <div className="cg-glass-dock">
            {/* Top Floating Control Dock */}
            <div className="cg-dock-bar">
              <div className="cg-dock-group">
                <span className="cg-dock-label">Theme</span>
                <div className="cg-skin-pills">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`cg-skin-pill ${themeId === preset.id ? 'is-active' : ''}`}
                      onClick={() => setThemeId(preset.id)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cg-dock-group">
                <span className="cg-dock-label">Tokens</span>
                <div className="cg-orbs">
                  {ACCENTS.map((item, idx) => (
                    <button
                      key={item.name}
                      type="button"
                      className={`cg-color-orb ${accentIdx === idx ? 'is-active' : ''}`}
                      style={{ '--orb': item.hex } as React.CSSProperties}
                      title={item.name}
                      aria-label={item.name}
                      onClick={() => setAccentIdx(idx)}
                    />
                  ))}
                </div>
              </div>

              <div className="cg-dock-group cg-dock-slider">
                <span className="cg-dock-label">
                  Width {containerWidthPct}% · <strong>{sizeTier.toUpperCase()}</strong>
                </span>
                <input
                  type="range"
                  min={38}
                  max={100}
                  value={containerWidthPct}
                  onChange={(e) => setContainerWidthPct(Number(e.target.value))}
                  aria-label="Resize container width"
                />
              </div>
            </div>

            {/* Center Stage Video Player */}
            <div className="cg-stage-outer">
              <div className="cg-stage-inner" style={{ width: `${containerWidthPct}%` }}>
                <MPlayer
                  ref={playerRef}
                  type="video"
                  theme={activeTheme}
                  tokens={tokens}
                  aspectRatio="16 / 9"
                  playlist={PLAYLIST}
                  repeat={repeatMode}
                  shuffle={shuffle}
                  onReady={() => pushLog('ready', `theme=${themeId}`)}
                  onPlay={() => pushLog('play', 'Playback started')}
                  onPause={() => pushLog('pause', 'Playback paused')}
                  onThemeChange={({ theme: next }) => pushLog('themechange', next)}
                  onChaptersLoaded={({ chapters: list }) => setChapters(list)}
                  onChapterChange={({ chapter, index }) => {
                    setActiveChapterIdx(index);
                    if (chapter) pushLog('chapterchange', chapter.title);
                  }}
                  onTrackChange={({ item, index }) => {
                    setActiveTrackIdx(index);
                    pushLog('trackchange', `#${index + 1} ${item.title ?? ''}`);
                  }}
                  onSubtitleChange={({ track }) =>
                    pushLog('subtitlechange', track ? track.label : 'Off')
                  }
                  onFullscreenChange={({ isFullscreen }) =>
                    pushLog('fullscreenchange', String(isFullscreen))
                  }
                  onResize={({ tier }) => setSizeTier(tier)}
                />
              </div>
            </div>

            {/* Integrated Chapter Strip */}
            <div className="cg-chapters-strip">
              {chapters.map((ch, idx) => (
                <button
                  key={`${ch.start}-${ch.title}`}
                  type="button"
                  className={`cg-ch-pill ${activeChapterIdx === idx ? 'is-active' : ''}`}
                  onClick={() => playerRef.current?.player?.seekToChapter(idx)}
                >
                  <span>{formatTime(ch.start)}</span>
                  <strong>{ch.title}</strong>
                </button>
              ))}
            </div>
          </div>

          {/* Floating Companion Cards: Playlist + Telemetry */}
          <div className="cg-companion-grid">
            <div className="cg-glass-card">
              <div className="cg-card-head">
                <h3>Playlist Queue</h3>
                <div className="cg-card-actions">
                  <button type="button" className="cg-soft-btn" onClick={cycleRepeat}>
                    Repeat: {repeatMode}
                  </button>
                  <button
                    type="button"
                    className={`cg-soft-btn ${shuffle ? 'is-on' : ''}`}
                    onClick={() => {
                      setShuffle((s) => !s);
                      pushLog('shufflechange', String(!shuffle));
                    }}
                  >
                    Shuffle
                  </button>
                </div>
              </div>
              <div className="cg-track-list">
                {PLAYLIST.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`cg-track-item ${activeTrackIdx === idx ? 'is-active' : ''}`}
                    onClick={() => void playerRef.current?.playTrack(idx)}
                  >
                    <span className="cg-track-num">0{idx + 1}</span>
                    <span className="cg-track-txt">
                      <strong>{item.title}</strong>
                      <small>{item.artist}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="cg-glass-card">
              <div className="cg-card-head">
                <h3>Live Event Stream</h3>
                <button type="button" className="cg-soft-btn" onClick={() => setLogs([])}>
                  Clear
                </button>
              </div>
              <div className="cg-logs">
                {logs.length === 0 ? (
                  <p className="cg-empty">Play video, swap themes, or seek chapters…</p>
                ) : (
                  logs.map((entry) => (
                    <div key={entry.id} className="cg-log-row">
                      <span>{entry.time}</span>
                      <strong>{entry.event}</strong>
                      <em>{entry.detail}</em>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Glass Stats Row */}
        <section className="cg-stats-row" aria-label="Library specs">
          {HERO_STATS.map((s) => (
            <div key={s.label} className="cg-stat-card">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </section>

        <main className="cg-main">
          {/* Features */}
          <section id="features" className="cg-section">
            <div className="cg-sec-head">
              <span className="cg-kicker">CAPABILITIES</span>
              <h2>Built for every styling system — zero lock-in</h2>
            </div>
            <div className="cg-features">
              {FEATURES.map((feat) => {
                const targetSlug = FEATURE_DOC_LINKS[feat.tag] ?? 'getting-started';
                return (
                  <article key={feat.title} className="cg-feat-card">
                    <span className="cg-feat-badge">{feat.tag}</span>
                    <h3>{feat.title}</h3>
                    <p>{feat.description}</p>
                    <a
                      href={`#/docs/${targetSlug}`}
                      className="cg-feat-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateDoc(targetSlug);
                      }}
                    >
                      Read guide →
                    </a>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Quick Start & Multi-CSS Styling Guide */}
          <section id="quickstart" className="cg-section">
            <div className="cg-sec-head">
              <span className="cg-kicker">STYLING &amp; QUICK START</span>
              <h2>Built-in themes, defineTheme(), Tailwind · StyleX · Emotion, or Primitives</h2>
            </div>
            <CodeTabs />
          </section>

          {/* Audio & Vanilla */}
          <section id="audio" className="cg-section">
            <div className="cg-sec-head">
              <span className="cg-kicker">AUDIO &amp; VANILLA</span>
              <h2>Same API for Audio Decks &amp; Pure Vanilla TypeScript</h2>
            </div>

            <div className="cg-two-col">
              <div className="cg-glass-card">
                <div className="cg-card-head">
                  <h3>Audio Decks (Basic &amp; Minimal)</h3>
                  <span className="cg-kicker-mini">&lt;audio&gt;</span>
                </div>
                <div className="cg-audio-stack">
                  <MPlayer
                    type="audio"
                    theme="basic"
                    preload="none"
                    tokens={tokens}
                    src="./media/VfE_html5.mp4"
                    mediaSession={{ title: 'Broadcast Audio — Basic Theme', artist: 'MPlayer' }}
                    chapters={[
                      { start: 0, title: 'Intro' },
                      { start: 20, title: 'Main Theme' },
                      { start: 45, title: 'Outro' },
                    ]}
                  />
                  <MPlayer
                    type="audio"
                    theme="minimal"
                    preload="none"
                    tokens={tokens}
                    src="./media/VfE_html5.mp4"
                    mediaSession={{ title: 'Floating Pill — Minimal Theme', artist: 'MPlayer' }}
                  />
                </div>
              </div>

              <div className="cg-glass-card">
                <div className="cg-card-head">
                  <h3>Pure Vanilla TypeScript Mount</h3>
                  <span className="cg-kicker-mini">new MPlayer()</span>
                </div>
                <video ref={vanillaVideoRef} />
              </div>
            </div>
          </section>

          {/* Documentation & API Directory */}
          <section id="docs" className="cg-section">
            <div className="cg-sec-head cg-sec-head-row">
              <div>
                <span className="cg-kicker">DOCUMENTATION &amp; API</span>
                <h2>Deep guides, CSS recipes, React primitives &amp; full API specs</h2>
              </div>
              <a
                href="#/docs/getting-started"
                className="cg-cta-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateDoc('getting-started');
                }}
              >
                Open Full Docs →
              </a>
            </div>

            <div className="cg-doc-dir-grid">
              {DOC_DIRECTORY_CARDS.map((card) => (
                <div key={card.title} className="cg-doc-dir-card">
                  <span className="cg-feat-badge">{card.badge}</span>
                  <h3>
                    <a
                      href={`#/docs/${card.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateDoc(card.slug);
                      }}
                    >
                      {card.title}
                    </a>
                  </h3>
                  <p>{card.desc}</p>
                  <div className="cg-doc-dir-links">
                    {card.links.map((item) => (
                      <a
                        key={item.slug + item.label}
                        href={`#/docs/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateDoc(item.slug);
                        }}
                      >
                        {item.label} →
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <footer className="cg-footer">
          <span>
            <strong>@dohoons/mplayer</strong> · MIT License
          </span>
          <div className="cg-footer-links">
            <a href="https://github.com/dohoons/mplayer-next" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a
              href="https://www.npmjs.com/package/@dohoons/mplayer"
              target="_blank"
              rel="noreferrer"
            >
              npm Core
            </a>
            <a
              href="https://www.npmjs.com/package/@dohoons/mplayer-react"
              target="_blank"
              rel="noreferrer"
            >
              npm React
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
