export type MediaType = 'video' | 'audio';
export type RepeatMode = 'none' | 'one' | 'all';
export type SizeTier = 'sm' | 'md' | 'lg';
export type BuiltInThemeName = 'basic' | 'minimal' | 'none';

export type MPlayerSlot =
  | 'root'
  | 'media'
  | 'poster'
  | 'centerPlay'
  | 'loader'
  | 'subtitles'
  | 'controls'
  | 'playButton'
  | 'prevButton'
  | 'nextButton'
  | 'muteButton'
  | 'volumeSlider'
  | 'progressSlider'
  | 'buffered'
  | 'progressFill'
  | 'progressThumb'
  | 'preview'
  | 'time'
  | 'chapterLabel'
  | 'trackTitle'
  | 'speedButton'
  | 'ccButton'
  | 'pipButton'
  | 'fullscreenButton';

export interface SlotStyleProps {
  className?: string;
  style?: Record<string, string | number | undefined>;
}

export type MPlayerClassNames = Partial<Record<MPlayerSlot, string>>;
export type MPlayerSlotProps = Partial<Record<MPlayerSlot, SlotStyleProps>>;
export type MPlayerTokens = Record<string, string>;

export interface SourceItem {
  src: string;
  type?: string;
  label?: string;
}

export interface SubtitleTrack {
  id?: string;
  src: string;
  srclang: string;
  label: string;
  kind?: 'subtitles' | 'captions';
  default?: boolean;
}

export interface ChapterItem {
  start: number;
  end?: number;
  title: string;
}

export interface ThumbnailCue {
  start: number;
  end: number;
  url: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export interface QualityLevel {
  id: string | number;
  label: string;
  height?: number;
  width?: number;
  bitrate?: number;
}

export interface MediaMetadataConfig {
  title?: string;
  artist?: string;
  album?: string;
  artwork?: MediaImage[];
}

export interface PlaylistItem extends MediaMetadataConfig {
  id?: string;
  src: string | SourceItem[];
  type?: MediaType;
  poster?: string;
  subtitles?: SubtitleTrack[];
  chapters?: ChapterItem[] | string;
  thumbnails?: string | ThumbnailResolver;
  duration?: number;
}

export type ThumbnailResolver = (time: number) => ThumbnailCue | null;

export interface ContextMenuItem {
  id?: string;
  label?: string;
  shortcut?: string;
  checked?: boolean;
  divider?: boolean;
  disabled?: boolean;
  action?: (player: IMPlayer) => void;
  children?: ContextMenuItem[];
}

export interface KeyboardConfig {
  enabled?: boolean;
  seekStep?: number;
  seekStepLarge?: number;
  volumeStep?: number;
}

export interface SourceAdapter {
  readonly name: string;
  canPlay(src: string, mimeType?: string): boolean;
  attach(media: HTMLMediaElement, src: string, player: IMPlayer): void | Promise<void>;
  detach(): void;
  getQualities?(): QualityLevel[];
  setQuality?(id: string | number): void;
  getCurrentQuality?(): string | number | null;
}

export interface ThemeRenderContext {
  mediaType: MediaType;
  mediaEl: HTMLMediaElement;
  player: IMPlayer;
}

export interface ThemeMountContext {
  container: HTMLElement;
  mediaType: MediaType;
  player: IMPlayer;
}

export interface ThemeDefinition {
  readonly name: string;
  /** Inherit markup & base styles from 'basic', 'minimal', or 'none' (clean unstyled slots). Defaults to 'none' when render() is omitted. */
  readonly extends?: BuiltInThemeName;
  /** Optional class added to root container */
  readonly className?: string;
  /** Default CSS custom property (--mp-*) tokens */
  readonly tokens?: MPlayerTokens;
  /** Slot classNames (Tailwind, Panda CSS, CSS Modules, Vanilla Extract, Emotion) */
  readonly classNames?: MPlayerClassNames;
  /** Slot props with className & style (StyleX, MUI, inline styles) */
  readonly slotProps?: MPlayerSlotProps;
  /** Optional custom DOM renderer using data-mp-* slots */
  render?(ctx: ThemeRenderContext): HTMLElement;
  /** Optional lifecycle hook; return a cleanup function if needed */
  mount?(ctx: ThemeMountContext): void | (() => void);
}

export type ThemeInput = BuiltInThemeName | (string & {}) | ThemeDefinition;

export interface MPlayerEventMap {
  // Native HTMLMediaElement events
  abort: Event;
  canplay: Event;
  canplaythrough: Event;
  durationchange: Event;
  emptied: Event;
  ended: Event;
  error: Event;
  loadeddata: Event;
  loadedmetadata: Event;
  loadstart: Event;
  pause: Event;
  play: Event;
  playing: Event;
  progress: Event;
  ratechange: Event;
  seeked: Event;
  seeking: Event;
  stalled: Event;
  suspend: Event;
  timeupdate: Event;
  volumechange: Event;
  waiting: Event;
  // Extended MPlayer events
  ready: { player: IMPlayer };
  destroy: { player: IMPlayer };
  fullscreenchange: { isFullscreen: boolean };
  pipchange: { isPiP: boolean };
  chapterchange: { chapter: ChapterItem | null; index: number };
  chaptersloaded: { chapters: ChapterItem[] };
  trackchange: { item: PlaylistItem; index: number };
  playlistchange: { items: PlaylistItem[]; index: number };
  repeatmodechange: { mode: RepeatMode };
  shufflechange: { shuffle: boolean };
  subtitlechange: { track: SubtitleTrack | null; index: number };
  qualitieschange: { qualities: QualityLevel[] };
  qualitychange: { quality: QualityLevel | null; id: string | number };
  themechange: { theme: string };
  resize: { width: number; height: number; tier: SizeTier };
  contextmenu: { event: MouseEvent };
}

export type MPlayerEventName = keyof MPlayerEventMap;
export type MPlayerEventHandler<K extends MPlayerEventName> = (
  payload: MPlayerEventMap[K],
) => void;

export interface MPlayerOptions {
  /** Built-in theme ('basic' | 'minimal' | 'none') or custom/3rd-party ThemeDefinition from defineTheme() */
  theme?: ThemeInput;
  /** CSS design token overrides (--mp-*) */
  tokens?: MPlayerTokens;
  /** Per-slot className overrides (Tailwind, Panda CSS, CSS Modules, Vanilla Extract, Emotion) */
  classNames?: MPlayerClassNames;
  /** Per-slot { className, style } overrides (StyleX, inline styles, MUI) */
  slotProps?: MPlayerSlotProps;
  /**
   * Bind directly to an existing container element (used by Headless React Primitives).
   * When provided, MPlayer does not wrap or replace DOM nodes — it wires slots inside this container.
   */
  container?: HTMLElement;
  flexible?: boolean;
  aspectRatio?: string;
  width?: string | number;
  height?: string | number;
  src?: string | SourceItem[];
  poster?: string;
  currentTime?: number;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  volume?: number;
  playbackRate?: number;
  playbackRates?: number[];
  preload?: 'none' | 'metadata' | 'auto';
  playsInline?: boolean;
  contextMenu?: boolean | ContextMenuItem[];
  keyboard?: boolean | KeyboardConfig;
  subtitles?: SubtitleTrack[];
  chapters?: ChapterItem[] | string;
  thumbnails?: string | ThumbnailResolver;
  playlist?: PlaylistItem[];
  initialTrackIndex?: number;
  repeat?: RepeatMode;
  shuffle?: boolean;
  mediaSession?: boolean | MediaMetadataConfig;
  adapters?: SourceAdapter[];
  controlsHideDelay?: number;
  events?: Partial<{ [K in MPlayerEventName]: MPlayerEventHandler<K> }>;
}

export interface IMPlayer {
  readonly el: HTMLMediaElement;
  readonly container: HTMLElement | null;
  readonly mediaType: MediaType;
  readonly isVideo: boolean;
  readonly isDestroyed: boolean;
  readonly isFullscreen: boolean;
  readonly isPiP: boolean;
  readonly paused: boolean;
  readonly duration: number;
  readonly bufferedPercent: number;
  readonly playbackRates: number[];
  src: string;
  volume: number;
  muted: boolean;
  currentTime: number;
  playbackRate: number;
  loop: boolean;
  play(): Promise<void>;
  pause(): this;
  togglePlay(): Promise<void>;
  stop(): this;
  seek(seconds: number): this;
  seekBy(deltaSeconds: number): this;
  toggleMute(): this;
  enterFullscreen(): Promise<void>;
  exitFullscreen(): Promise<void>;
  toggleFullscreen(): Promise<void>;
  enterPiP(): Promise<void>;
  exitPiP(): Promise<void>;
  togglePiP(): Promise<void>;
  setTheme(theme: ThemeInput): this;
  setTokens(tokens: MPlayerTokens): this;
  setClassNames(classNames: MPlayerClassNames): this;
  setSlotProps(slotProps: MPlayerSlotProps): this;
  setSource(source: string | SourceItem[], metadata?: MediaMetadataConfig): Promise<void>;
  // Subtitles
  getSubtitles(): SubtitleTrack[];
  getActiveSubtitleIndex(): number;
  setSubtitle(index: number): this;
  toggleSubtitles(): this;
  // Chapters
  getChapters(): ChapterItem[];
  getCurrentChapter(): ChapterItem | null;
  seekToChapter(index: number): this;
  // Playlist
  getPlaylist(): PlaylistItem[];
  getCurrentTrackIndex(): number;
  setPlaylist(items: PlaylistItem[], startIndex?: number): Promise<void>;
  addTrack(item: PlaylistItem): this;
  removeTrack(index: number): this;
  playTrack(index: number): Promise<void>;
  nextTrack(): Promise<void>;
  prevTrack(): Promise<void>;
  getRepeatMode(): RepeatMode;
  setRepeatMode(mode: RepeatMode): this;
  isShuffle(): boolean;
  setShuffle(enabled: boolean): this;
  // Qualities (via adapter)
  getQualities(): QualityLevel[];
  getCurrentQuality(): string | number | null;
  setQuality(id: string | number): this;
  // Events & lifecycle
  on<K extends MPlayerEventName>(event: K, handler: MPlayerEventHandler<K>): () => void;
  once<K extends MPlayerEventName>(event: K, handler: MPlayerEventHandler<K>): () => void;
  off<K extends MPlayerEventName>(event: K, handler?: MPlayerEventHandler<K>): this;
  destroy(): void;
}
