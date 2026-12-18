import {
  MPlayer as VanillaMPlayer,
  formatTime,
  type ChapterItem,
  type PlaylistItem,
  type RepeatMode,
  type SizeTier,
  type ThumbnailCue,
} from '@dohoons/mplayer';
import { MPlayer, type MPlayerHandle } from '@dohoons/mplayer-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiReference } from './components/ApiReference';
import { CodeTabs } from './components/CodeTabs';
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

const ACCENTS = [
  { name: 'Amber', hex: '#f59e0b', glow: 'rgba(245, 158, 11, 0.35)' },
  { name: 'Crimson', hex: '#ef4444', glow: 'rgba(239, 68, 68, 0.38)' },
  { name: 'Cyan', hex: '#06b6d4', glow: 'rgba(6, 182, 212, 0.38)' },
  { name: 'Emerald', hex: '#10b981', glow: 'rgba(16, 185, 129, 0.38)' },
  { name: 'Chalk', hex: '#f4f5f7', glow: 'rgba(244, 245, 247, 0.32)' },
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

export function App() {
  const playerRef = useRef<MPlayerHandle>(null);
  const vanillaVideoRef = useRef<HTMLVideoElement | null>(null);

  const [skin, setSkin] = useState<'basic' | 'minimal' | 'studio-tape'>('basic');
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

  const pushLog = useCallback((event: string, detail: string) => {
    const now = new Date();
    const stamp = now.toTimeString().slice(0, 8);
    globalLogId += 1;
    const id = globalLogId;
    setLogs((prev) => [{ id, time: stamp, event, detail }, ...prev.slice(0, 14)]);
  }, []);

  const theme = useMemo(() => {
    const a = ACCENTS[accentIdx]!;
    return {
      accent: a.hex,
      'accent-glow': a.glow,
    };
  }, [accentIdx]);

  // Pure Vanilla TS demo instance (outside React wrapper)
  useEffect(() => {
    const el = vanillaVideoRef.current;
    if (!el) return;
    const instance = new VanillaMPlayer(el, {
      skin: 'minimal',
      aspectRatio: '16 / 9',
      poster: './media/big-buck-bunny_poster.png',
      src: './media/VfE_html5.mp4',
      chapters: [
        { start: 0, title: 'Opening' },
        { start: 20, title: 'Middle' },
        { start: 42, title: 'Ending' },
      ],
    });
    return () => {
      instance.destroy();
    };
  }, []);

  const cycleRepeat = () => {
    const order: RepeatMode[] = ['none', 'all', 'one'];
    const next = order[(order.indexOf(repeatMode) + 1) % order.length]!;
    setRepeatMode(next);
    pushLog('repeatmodechange', next);
  };

  const installCmd = INSTALL_COMMANDS[pkgManager];

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopiedInstall(true);
      setTimeout(() => setCopiedInstall(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="pg-page">
      {/* Top Sticky Navigation */}
      <nav className="pg-nav" aria-label="Primary navigation">
        <div className="pg-nav-inner">
          <a href="#top" className="pg-nav-brand">
            <span className="pg-nav-dot" aria-hidden="true" />
            <span>@dohoons/</span>
            <em>mplayer</em>
            <span className="pg-nav-ver">v1.0</span>
          </a>

          <div className="pg-nav-links">
            <a href="#demo">Demo</a>
            <a href="#features">Features</a>
            <a href="#quickstart">Quick Start</a>
            <a href="#skins">Audio &amp; Vanilla</a>
            <a href="#api">API</a>
          </div>

          <div className="pg-nav-actions">
            <a
              href="https://www.npmjs.com/package/@dohoons/mplayer"
              target="_blank"
              rel="noreferrer"
              className="pg-nav-ext"
            >
              npm
            </a>
            <a
              href="https://github.com/dohoons/mplayer-next"
              target="_blank"
              rel="noreferrer"
              className="pg-nav-cta"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </nav>

      <div id="top" className="pg-shell">
        {/* Editorial Hero */}
        <header className="pg-hero">
          <div className="pg-hero-copy">
            <span className="pg-badge">ZERO-DEPENDENCY · TYPESCRIPT · SKINNABLE</span>
            <h1>
              One media engine.
              <br />
              <em>Any skin.</em> Zero bloat.
            </h1>
            <p className="pg-lead">
              A modern HTML5 media player that wraps native <code>&lt;video&gt;</code> and{' '}
              <code>&lt;audio&gt;</code> with zero runtime dependencies. Powered by CSS Container
              Queries, design tokens, WebVTT subtitles, chapters &amp; thumbnails, HLS/DASH
              adapters, and an official React wrapper.
            </p>

            <div className="pg-hero-cta-row">
              <a href="#demo" className="pg-btn-primary">
                Live Playground
              </a>
              <a href="#quickstart" className="pg-btn-ghost">
                Quick Start Guide
              </a>
            </div>

            <div className="pg-install-box" aria-label="Package installation command">
              <div className="pg-pm-tabs" role="tablist" aria-label="Package manager">
                {(['npm', 'pnpm', 'yarn', 'bun'] as const).map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    role="tab"
                    aria-selected={pkgManager === pm}
                    className={`pg-pm-tab ${pkgManager === pm ? 'is-active' : ''}`}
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
                className="pg-install-btn"
                onClick={() => void copyInstall()}
                title="Click to copy install command"
              >
                <code>{installCmd}</code>
                <span className="pg-install-tag">{copiedInstall ? 'Copied ✓' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="pg-stats-strip" aria-label="Library highlights">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="pg-stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </header>

        <main className="pg-main">
          {/* Section 1: Interactive Live Demo */}
          <section id="demo" className="pg-section">
            <div className="pg-section-head">
              <span className="pg-eyebrow">01 · INTERACTIVE PLAYGROUND</span>
              <h2>Hot-swap skins, tweak tokens, and test responsive breakpoints live</h2>
              <p>
                Switch skins mid-playback, drag the container width slider to inspect{' '}
                <code>@container</code> breakpoints, right-click for the custom menu, or hover the
                scrub rail for chapter &amp; thumbnail previews.
              </p>
            </div>

            <div className="pg-toolbar" aria-label="Interactive player controls">
              <div className="pg-tool-group">
                <span className="pg-tool-label">SKIN</span>
                <div className="pg-seg">
                  {(['basic', 'minimal', 'studio-tape'] as const).map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`pg-seg-btn ${skin === name ? 'is-active' : ''}`}
                      onClick={() => setSkin(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pg-tool-group">
                <span className="pg-tool-label">ACCENT TOKEN</span>
                <div className="pg-swatches">
                  {ACCENTS.map((item, idx) => (
                    <button
                      key={item.name}
                      type="button"
                      className={`pg-swatch ${accentIdx === idx ? 'is-active' : ''}`}
                      style={{ '--swatch': item.hex } as React.CSSProperties}
                      title={item.name}
                      aria-label={`Accent ${item.name}`}
                      onClick={() => setAccentIdx(idx)}
                    />
                  ))}
                </div>
              </div>

              <div className="pg-tool-group pg-width-tool">
                <span className="pg-tool-label">
                  WIDTH · <strong>{containerWidthPct}%</strong> ({sizeTier.toUpperCase()})
                </span>
                <input
                  type="range"
                  min={32}
                  max={100}
                  value={containerWidthPct}
                  onChange={(e) => setContainerWidthPct(Number(e.target.value))}
                  aria-label="Resize player container width"
                />
              </div>
            </div>

            <div className="pg-stage-grid">
              <div className="pg-stage-column">
                <div className="pg-stage-frame" style={{ width: `${containerWidthPct}%` }}>
                  <MPlayer
                    ref={playerRef}
                    type="video"
                    skin={skin}
                    theme={theme}
                    aspectRatio="16 / 9"
                    playlist={PLAYLIST}
                    repeat={repeatMode}
                    shuffle={shuffle}
                    onReady={() => pushLog('ready', `skin=${skin}`)}
                    onPlay={() => pushLog('play', 'Playback started')}
                    onPause={() => pushLog('pause', 'Playback paused')}
                    onSkinChange={({ skin: next }) => pushLog('skinchange', next)}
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

                {/* Chapter Jump Strip */}
                <div className="pg-card">
                  <div className="pg-card-head">
                    <h3>Chapters</h3>
                    <span className="pg-hint">WebVTT markers · Hover seekbar for preview</span>
                  </div>
                  <div className="pg-chapters">
                    {chapters.map((ch, idx) => (
                      <button
                        key={`${ch.start}-${ch.title}`}
                        type="button"
                        className={`pg-chapter-chip ${activeChapterIdx === idx ? 'is-active' : ''}`}
                        onClick={() => playerRef.current?.player?.seekToChapter(idx)}
                      >
                        <span className="pg-chip-time">{formatTime(ch.start)}</span>
                        <span className="pg-chip-title">{ch.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <aside className="pg-side-column">
                {/* Playlist Panel */}
                <div className="pg-card">
                  <div className="pg-card-head">
                    <h3>Playlist</h3>
                    <div className="pg-mini-actions">
                      <button type="button" className="pg-pill-btn" onClick={cycleRepeat}>
                        Repeat: {repeatMode}
                      </button>
                      <button
                        type="button"
                        className={`pg-pill-btn ${shuffle ? 'is-on' : ''}`}
                        onClick={() => {
                          setShuffle((s) => !s);
                          pushLog('shufflechange', String(!shuffle));
                        }}
                      >
                        Shuffle
                      </button>
                    </div>
                  </div>
                  <ul className="pg-playlist">
                    {PLAYLIST.map((item, idx) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`pg-track-row ${activeTrackIdx === idx ? 'is-active' : ''}`}
                          onClick={() => void playerRef.current?.playTrack(idx)}
                        >
                          <span className="pg-track-num">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="pg-track-info">
                            <strong>{item.title}</strong>
                            <small>{item.artist}</small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Event Telemetry */}
                <div className="pg-card pg-log-card">
                  <div className="pg-card-head">
                    <h3>Event Telemetry</h3>
                    <button type="button" className="pg-pill-btn" onClick={() => setLogs([])}>
                      Clear
                    </button>
                  </div>
                  <div className="pg-logs">
                    {logs.length === 0 ? (
                      <p className="pg-empty">Interact with the player to see live events…</p>
                    ) : (
                      logs.map((entry) => (
                        <div key={entry.id} className="pg-log-row">
                          <span className="pg-log-time">{entry.time}</span>
                          <span className="pg-log-evt">{entry.event}</span>
                          <span className="pg-log-detail">{entry.detail}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </section>

          {/* Section 2: Features Bento Grid */}
          <section id="features" className="pg-section">
            <div className="pg-section-head">
              <span className="pg-eyebrow">02 · ARCHITECTURE</span>
              <h2>Production-ready capabilities on a featherweight core</h2>
              <p>
                Zero runtime dependencies by default — tree-shake what you need and plug in skins or
                streaming adapters cleanly without bloat.
              </p>
            </div>

            <div className="pg-feature-grid">
              {FEATURES.map((feat) => (
                <article key={feat.title} className="pg-feature-card">
                  <span className="pg-feature-tag">{feat.tag}</span>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Section 3: Quick Start Code Examples */}
          <section id="quickstart" className="pg-section">
            <div className="pg-section-head">
              <span className="pg-eyebrow">03 · QUICK START</span>
              <h2>Up and running in five lines — Vanilla, React, Streaming, or Custom Skins</h2>
              <p>
                Import a stylesheet and mount <code>new MPlayer()</code> or{' '}
                <code>&lt;MPlayer /&gt;</code> with zero boilerplate.
              </p>
            </div>

            <CodeTabs />
          </section>

          {/* Section 4: Audio Decks + Vanilla TS Mount */}
          <section id="skins" className="pg-section">
            <div className="pg-section-head">
              <span className="pg-eyebrow">04 · AUDIO &amp; VANILLA SHOWCASE</span>
              <h2>One consistent interface for video, audio, and any framework</h2>
            </div>

            <div className="pg-secondary-grid">
              <div className="pg-card">
                <div className="pg-card-head">
                  <h3>Audio Deck · Basic &amp; Minimal</h3>
                  <span className="pg-hint">Same engine, zero video chrome</span>
                </div>
                <div className="pg-audio-stack">
                  <MPlayer
                    type="audio"
                    skin="basic"
                    theme={theme}
                    src="./media/VfE_html5.mp4"
                    mediaSession={{ title: 'Broadcast Audio — Basic Skin', artist: 'MPlayer' }}
                    chapters={[
                      { start: 0, title: 'Intro' },
                      { start: 20, title: 'Main Theme' },
                      { start: 45, title: 'Outro' },
                    ]}
                  />
                  <MPlayer
                    type="audio"
                    skin="minimal"
                    src="./media/VfE_html5.mp4"
                    mediaSession={{ title: 'Floating Pill — Minimal Skin', artist: 'MPlayer' }}
                  />
                </div>
              </div>

              <div className="pg-card">
                <div className="pg-card-head">
                  <h3>Vanilla TypeScript Mount</h3>
                  <span className="pg-hint">new MPlayer(videoEl, options)</span>
                </div>
                <div className="pg-vanilla-host">
                  <video ref={vanillaVideoRef} />
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: API Reference */}
          <section id="api" className="pg-section">
            <div className="pg-section-head">
              <span className="pg-eyebrow">05 · API REFERENCE</span>
              <h2>Options, Methods, Events, CSS Tokens &amp; Shortcuts</h2>
              <p>Every option and event payload ships with strict TypeScript definitions.</p>
            </div>

            <ApiReference />
          </section>
        </main>

        {/* Footer */}
        <footer className="pg-footer">
          <div className="pg-footer-left">
            <strong>@dohoons/mplayer</strong>
            <span>MIT License · Built with TypeScript &amp; Vite</span>
          </div>
          <div className="pg-footer-links">
            <a href="https://github.com/dohoons/mplayer-next" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a
              href="https://www.npmjs.com/package/@dohoons/mplayer"
              target="_blank"
              rel="noreferrer"
            >
              @dohoons/mplayer
            </a>
            <a
              href="https://www.npmjs.com/package/@dohoons/mplayer-react"
              target="_blank"
              rel="noreferrer"
            >
              @dohoons/mplayer-react
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
