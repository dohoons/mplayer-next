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

const PLAYLIST: PlaylistItem[] = [
  {
    id: 'bbb-hd',
    title: 'Big Buck Bunny — Open Movie Sample',
    artist: 'Blender Foundation',
    album: 'MPlayer Showcase',
    src: [
      { src: '/media/VfE_html5.mp4', type: 'video/mp4' },
      { src: '/media/VfE.webm', type: 'video/webm' },
    ],
    poster: '/media/poster.png',
    subtitles: [
      { src: '/media/subtitles-ko.vtt', srclang: 'ko', label: '한국어', default: true },
      { src: '/media/subtitles-en.vtt', srclang: 'en', label: 'English' },
    ],
    chapters: '/media/chapters.vtt',
    thumbnails: (time: number): ThumbnailCue => ({
      start: Math.floor(time),
      end: Math.floor(time) + 1,
      url: time > 25 ? '/media/big-buck-bunny_poster.png' : '/media/poster.png',
    }),
  },
  {
    id: 'bbb-alt',
    title: 'Big Buck Bunny — Director Cut Loop',
    artist: 'Peach Open Movie',
    album: 'MPlayer Showcase',
    src: '/media/VfE_html5.mp4',
    poster: '/media/big-buck-bunny_poster.png',
    subtitles: [{ src: '/media/subtitles-en.vtt', srclang: 'en', label: 'English', default: true }],
    chapters: [
      { start: 0, end: 18, title: 'Intro Sequence' },
      { start: 18, end: 40, title: 'Woodland Chase' },
      { start: 40, end: 60, title: 'Credits' },
    ],
    thumbnails: (time: number): ThumbnailCue => ({
      start: Math.floor(time),
      end: Math.floor(time) + 1,
      url: '/media/big-buck-bunny_poster.png',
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
      poster: '/media/big-buck-bunny_poster.png',
      src: '/media/VfE_html5.mp4',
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

  return (
    <div className="pg-shell">
      <header className="pg-header">
        <div className="pg-brand">
          <span className="pg-badge">v1.0 · ZERO-DEP CORE</span>
          <h1>
            <span>@dohoons/</span>
            <em>mplayer</em>
          </h1>
          <p className="pg-lead">
            Modern, skinnable HTML5 video &amp; audio engine built with TypeScript, CSS Container
            Queries, WebVTT subtitles/chapters/thumbnails, streaming adapters, and a React wrapper.
          </p>
        </div>
        <div className="pg-install">
          <code>pnpm add @dohoons/mplayer @dohoons/mplayer-react</code>
        </div>
      </header>

      <main className="pg-main">
        {/* Control Toolbar */}
        <section className="pg-toolbar" aria-label="Interactive player controls">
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
              CONTAINER WIDTH · <strong>{containerWidthPct}%</strong> ({sizeTier.toUpperCase()})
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
        </section>

        {/* Main Interactive Video Stage + Side Panel */}
        <section className="pg-stage-grid">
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
                <h2>Chapters</h2>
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
                <h2>Playlist</h2>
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
                <h2>Event Telemetry</h2>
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
        </section>

        {/* Secondary Showcase Grid: Audio Decks + Vanilla TS */}
        <section className="pg-secondary-grid">
          <div className="pg-card">
            <div className="pg-card-head">
              <h2>Audio Deck · Basic &amp; Minimal</h2>
              <span className="pg-hint">Same engine, zero video chrome</span>
            </div>
            <div className="pg-audio-stack">
              <MPlayer
                type="audio"
                skin="basic"
                theme={theme}
                src="/media/VfE_html5.mp4"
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
                src="/media/VfE_html5.mp4"
                mediaSession={{ title: 'Floating Pill — Minimal Skin', artist: 'MPlayer' }}
              />
            </div>
          </div>

          <div className="pg-card">
            <div className="pg-card-head">
              <h2>Vanilla TypeScript Mount</h2>
              <span className="pg-hint">new MPlayer(videoEl, options)</span>
            </div>
            <div className="pg-vanilla-host">
              <video ref={vanillaVideoRef} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
