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

export function App() {
  const playerRef = useRef<MPlayerHandle>(null);
  const vanillaVideoRef = useRef<HTMLVideoElement | null>(null);

  const [skin, setSkin] = useState<'basic' | 'minimal' | 'studio-tape'>('minimal');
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
    setLogs((prev) => [{ id, time: stamp, event, detail }, ...prev.slice(0, 12)]);
  }, []);

  const theme = useMemo(() => {
    const a = ACCENTS[accentIdx]!;
    return { accent: a.hex, 'accent-glow': a.glow };
  }, [accentIdx]);

  useEffect(() => {
    const el = vanillaVideoRef.current;
    if (!el) return;
    const instance = new VanillaMPlayer(el, {
      skin: 'basic',
      aspectRatio: '16 / 9',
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
      {/* Floating Glass Pill Navbar */}
      <div className="cg-nav-wrap">
        <nav className="cg-nav" aria-label="Primary navigation">
          <a href="#top" className="cg-brand">
            <span className="cg-orb" aria-hidden="true">
              ▶
            </span>
            <span className="cg-brand-txt">
              <small>@dohoons/</small>mplayer
            </span>
          </a>

          <div className="cg-nav-links">
            <a href="#showcase">Showcase</a>
            <a href="#features">Features</a>
            <a href="#quickstart">Quick Start</a>
            <a href="#audio">Audio &amp; Vanilla</a>
            <a href="#api">API</a>
          </div>

          <div className="cg-nav-right">
            <a
              href="https://www.npmjs.com/package/@dohoons/mplayer"
              target="_blank"
              rel="noreferrer"
              className="cg-nav-ghost"
            >
              npm
            </a>
            <a
              href="https://github.com/dohoons/mplayer-next"
              target="_blank"
              rel="noreferrer"
              className="cg-nav-primary"
            >
              GitHub ↗
            </a>
          </div>
        </nav>
      </div>

      <div id="top" className="cg-shell">
        {/* Compact Airy Centered Hero */}
        <header className="cg-hero">
          <div className="cg-hero-pill">
            <span className="cg-pulse" />
            HTML5 Video &amp; Audio Player · Zero Deps · 17 kB gzip
          </div>

          <h1>
            Media playback, <span className="cg-gradient-text">beautifully skinnable.</span>
          </h1>

          <p className="cg-subtitle">
            Drop-in TypeScript player for <code>&lt;video&gt;</code> and <code>&lt;audio&gt;</code>{' '}
            with live-swappable skins, WebVTT subtitles &amp; chapters, HLS/DASH adapters, and a
            React 18/19 wrapper.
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
        </header>

        {/* ABOVE-THE-FOLD FLOATING GLASS MEDIA SHOWCASE */}
        <section id="showcase" className="cg-showcase">
          <div className="cg-glass-dock">
            {/* Top Floating Control Dock */}
            <div className="cg-dock-bar">
              <div className="cg-dock-group">
                <span className="cg-dock-label">Skin</span>
                <div className="cg-skin-pills">
                  {(['minimal', 'basic', 'studio-tape'] as const).map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`cg-skin-pill ${skin === name ? 'is-active' : ''}`}
                      onClick={() => setSkin(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cg-dock-group">
                <span className="cg-dock-label">Accent</span>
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
                  <p className="cg-empty">Play video, swap skins, or seek chapters…</p>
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
              <h2>Modern media architecture without the complexity</h2>
            </div>
            <div className="cg-features">
              {FEATURES.map((feat) => (
                <article key={feat.title} className="cg-feat-card">
                  <span className="cg-feat-badge">{feat.tag}</span>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Quick Start */}
          <section id="quickstart" className="cg-section">
            <div className="cg-sec-head">
              <span className="cg-kicker">QUICK START</span>
              <h2>Drop in with Vanilla TS, React, HLS/DASH, or Custom Skins</h2>
            </div>
            <CodeTabs />
          </section>

          {/* Audio & Vanilla */}
          <section id="audio" className="cg-section">
            <div className="cg-sec-head">
              <span className="cg-kicker">AUDIO &amp; VANILLA TS</span>
              <h2>Consistent skins for audio decks and framework-free embeds</h2>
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
                    theme={theme}
                    src="./media/VfE_html5.mp4"
                    mediaSession={{ title: 'Floating Pill — Minimal Skin', artist: 'MPlayer' }}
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

          {/* API Reference */}
          <section id="api" className="cg-section">
            <div className="cg-sec-head">
              <span className="cg-kicker">API REFERENCE</span>
              <h2>Options, Methods, Events, CSS Tokens &amp; Keyboard Shortcuts</h2>
            </div>
            <ApiReference />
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
