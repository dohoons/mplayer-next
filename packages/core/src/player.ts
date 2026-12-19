import { NativeAdapter } from './adapters/native';
import { ChaptersManager } from './core/chapters';
import { EventBus } from './core/event-bus';
import { FullscreenController } from './core/fullscreen';
import { KeyboardController } from './core/keyboard';
import { MediaSessionController } from './core/media-session';
import { PiPController } from './core/pip';
import { PlaylistManager } from './core/playlist';
import { SubtitleManager } from './core/subtitles';
import { ThumbnailManager } from './core/thumbnails';
import { basicTheme } from './themes/basic';
import { ICONS } from './themes/icons';
import { minimalTheme } from './themes/minimal';
import { noneTheme } from './themes/none';
import { getTheme, registerTheme } from './themes/registry';
import type {
  ChapterItem,
  ContextMenuItem,
  IMPlayer,
  MediaMetadataConfig,
  MediaType,
  MPlayerClassNames,
  MPlayerEventHandler,
  MPlayerEventName,
  MPlayerOptions,
  MPlayerSlot,
  MPlayerSlotProps,
  MPlayerTokens,
  PlaylistItem,
  QualityLevel,
  RepeatMode,
  SizeTier,
  SlotStyleProps,
  SourceAdapter,
  SourceItem,
  SubtitleTrack,
  ThemeDefinition,
  ThemeInput,
} from './types';
import { ContextMenu } from './ui/context-menu';
import { Slider } from './ui/slider';
import {
  clamp,
  escapeHtml,
  formatTime,
  getSizeTier,
  isIOS,
  NATIVE_MEDIA_EVENTS,
  toCssSize,
} from './util';

// Register built-in themes by default
registerTheme(basicTheme);
registerTheme(minimalTheme);
registerTheme(noneTheme);

interface UIRefs {
  mediaWrap: HTMLElement | null;
  poster: HTMLElement | null;
  centerPlay: HTMLButtonElement | null;
  loader: HTMLElement | null;
  subtitles: HTMLElement | null;
  controls: HTMLElement | null;
  btnPlay: HTMLButtonElement | null;
  btnPrev: HTMLButtonElement | null;
  btnNext: HTMLButtonElement | null;
  btnMute: HTMLButtonElement | null;
  btnSpeed: HTMLButtonElement | null;
  btnCC: HTMLButtonElement | null;
  btnPiP: HTMLButtonElement | null;
  btnFullscreen: HTMLButtonElement | null;
  progressEl: HTMLElement | null;
  bufferedEl: HTMLElement | null;
  progressFillEl: HTMLElement | null;
  progressThumbEl: HTMLElement | null;
  volumeEl: HTMLElement | null;
  timeWrap: HTMLElement | null;
  timeCurrent: HTMLElement | null;
  timeDuration: HTMLElement | null;
  chapterLabel: HTMLElement | null;
  trackTitle: HTMLElement | null;
  previewEl: HTMLElement | null;
  previewThumb: HTMLElement | null;
  previewChapter: HTMLElement | null;
  previewTime: HTMLElement | null;
}

interface AppliedSlotStyle {
  el: HTMLElement;
  classes: string[];
  styleKeys: string[];
}

const DEFAULT_PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

function setBoolAttr(el: Element | null | undefined, name: string, on: boolean): void {
  if (!el) return;
  if (on) {
    el.setAttribute(name, '');
  } else {
    el.removeAttribute(name);
  }
}

function splitClasses(str?: string): string[] {
  if (!str) return [];
  return str
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export class MPlayer implements IMPlayer {
  readonly el: HTMLMediaElement;
  readonly mediaType: MediaType;
  readonly isVideo: boolean;
  readonly playbackRates: number[];

  private opt: MPlayerOptions;
  private bus = new EventBus();
  private _container: HTMLElement | null = null;
  private _externalContainer = false;
  private _destroyed = false;
  private _hasPlayed = false;
  private activeTheme: ThemeDefinition = basicTheme;

  private currentTokens: MPlayerTokens = {};
  private currentClassNames: MPlayerClassNames = {};
  private currentSlotProps: MPlayerSlotProps = {};
  private appliedSlotStyles: AppliedSlotStyle[] = [];

  private ui: UIRefs | null = null;
  private progressSlider: Slider | null = null;
  private volumeSlider: Slider | null = null;
  private contextMenu: ContextMenu | null = null;

  private fullscreenCtrl: FullscreenController;
  private pipCtrl: PiPController;
  private keyboardCtrl: KeyboardController;
  private mediaSessionCtrl: MediaSessionController;
  private chaptersMgr = new ChaptersManager();
  private thumbnailsMgr = new ThumbnailManager();
  private subtitlesMgr = new SubtitleManager();
  private playlistMgr = new PlaylistManager();

  private adapters: SourceAdapter[];
  private nativeAdapter = new NativeAdapter();
  private activeAdapter: SourceAdapter | null = null;

  private mediaAbort: AbortController | null = null;
  private uiAbort: AbortController | null = null;
  private themeCleanup: (() => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private activeTimer: ReturnType<typeof setTimeout> | null = null;
  private lastSizeTier: SizeTier | null = null;
  private pendingStartTime: number | null = null;

  private originalAttrs: {
    controls: boolean;
    playsInline: string | null;
    preload: string | null;
    tabIndex: string | null;
  };

  constructor(target: string | HTMLMediaElement, options: MPlayerOptions = {}) {
    const resolved =
      typeof target === 'string' ? document.querySelector<HTMLMediaElement>(target) : target;

    if (!resolved || !(resolved.tagName === 'VIDEO' || resolved.tagName === 'AUDIO')) {
      throw new Error(
        `[MPlayer] Target must be a valid <video> or <audio> element or selector. Received: ${String(target)}`,
      );
    }

    this.el = resolved;
    this.isVideo = this.el.tagName === 'VIDEO';
    this.mediaType = this.isVideo ? 'video' : 'audio';
    this.opt = { ...options };
    this.currentTokens = { ...(options.tokens ?? {}) };
    this.currentClassNames = { ...(options.classNames ?? {}) };
    this.currentSlotProps = { ...(options.slotProps ?? {}) };

    this.playbackRates = options.playbackRates?.length
      ? options.playbackRates.slice()
      : DEFAULT_PLAYBACK_RATES.slice();
    this.adapters = options.adapters?.slice() ?? [];

    this.originalAttrs = {
      controls: this.el.controls,
      playsInline: this.el.getAttribute('playsinline'),
      preload: this.el.getAttribute('preload'),
      tabIndex: this.el.getAttribute('tabindex'),
    };

    this.fullscreenCtrl = new FullscreenController(
      () => this._container,
      this.el,
      (isFullscreen) => {
        this.syncFullscreenButton(isFullscreen);
        this.bus.emit('fullscreenchange', { isFullscreen });
      },
    );

    this.pipCtrl = new PiPController(this.el, (isPiP) => {
      setBoolAttr(this._container, 'data-pip', isPiP);
      if (this.ui?.btnPiP) {
        this.ui.btnPiP.setAttribute('aria-pressed', isPiP ? 'true' : 'false');
        setBoolAttr(this.ui.btnPiP, 'data-pip', isPiP);
      }
      this.bus.emit('pipchange', { isPiP });
    });

    this.keyboardCtrl = new KeyboardController(this, options.keyboard);
    this.mediaSessionCtrl = new MediaSessionController(this);

    if (options.events) {
      for (const [eventName, handler] of Object.entries(options.events)) {
        if (handler) {
          this.on(eventName as MPlayerEventName, handler as MPlayerEventHandler<any>);
        }
      }
    }

    this.init();
  }

  // ---------------------------------------------------------------------------
  // Public Getters / Setters
  // ---------------------------------------------------------------------------

  get container(): HTMLElement | null {
    return this._container;
  }

  get isDestroyed(): boolean {
    return this._destroyed;
  }

  get isFullscreen(): boolean {
    return this.fullscreenCtrl.isFullscreen;
  }

  get isPiP(): boolean {
    return this.pipCtrl.isPiP;
  }

  get paused(): boolean {
    return this.el.paused;
  }

  get duration(): number {
    return Number.isFinite(this.el.duration) ? this.el.duration : 0;
  }

  get bufferedPercent(): number {
    const dur = this.duration;
    if (dur <= 0 || !this.el.buffered || this.el.buffered.length === 0) return 0;
    const t = this.el.currentTime;
    for (let i = 0; i < this.el.buffered.length; i++) {
      if (this.el.buffered.start(i) <= t && t <= this.el.buffered.end(i)) {
        return clamp((this.el.buffered.end(i) / dur) * 100, 0, 100);
      }
    }
    return clamp((this.el.buffered.end(this.el.buffered.length - 1) / dur) * 100, 0, 100);
  }

  get src(): string {
    return this.el.currentSrc || this.el.src;
  }

  set src(url: string) {
    void this.setSource(url);
  }

  get volume(): number {
    return this.el.volume;
  }

  set volume(val: number) {
    const next = clamp(val, 0, 1);
    this.el.volume = next;
    if (next > 0 && this.el.muted) {
      this.el.muted = false;
    }
    this.syncVolumeUI();
  }

  get muted(): boolean {
    return this.el.muted;
  }

  set muted(flag: boolean) {
    this.el.muted = Boolean(flag);
    this.syncVolumeUI();
  }

  get currentTime(): number {
    return this.el.currentTime;
  }

  set currentTime(seconds: number) {
    this.seek(seconds);
  }

  get playbackRate(): number {
    return this.el.playbackRate;
  }

  set playbackRate(rate: number) {
    if (!Number.isFinite(rate) || rate <= 0) return;
    this.el.playbackRate = rate;
    this.syncSpeedUI();
  }

  get loop(): boolean {
    return this.el.loop;
  }

  set loop(flag: boolean) {
    this.el.loop = Boolean(flag);
  }

  // ---------------------------------------------------------------------------
  // Playback Controls
  // ---------------------------------------------------------------------------

  async play(): Promise<void> {
    if (this._destroyed) return;
    try {
      const result = this.el.play();
      if (result && typeof result.then === 'function') {
        await result;
      }
    } catch {
      // Autoplay policies may reject play() without user gesture
    }
  }

  pause(): this {
    if (this._destroyed) return this;
    this.el.pause();
    return this;
  }

  async togglePlay(): Promise<void> {
    if (this.el.paused || this.el.ended) {
      await this.play();
    } else {
      this.pause();
    }
  }

  stop(): this {
    this.pause();
    this.seek(0);
    return this;
  }

  seek(seconds: number): this {
    if (this._destroyed || !Number.isFinite(seconds)) return this;
    const max = this.duration > 0 ? this.duration : Number.POSITIVE_INFINITY;
    this.el.currentTime = clamp(seconds, 0, max);
    this.syncTimeUI();
    return this;
  }

  seekBy(deltaSeconds: number): this {
    return this.seek(this.el.currentTime + deltaSeconds);
  }

  toggleMute(): this {
    this.muted = !this.el.muted;
    return this;
  }

  // ---------------------------------------------------------------------------
  // Fullscreen & PiP
  // ---------------------------------------------------------------------------

  async enterFullscreen(): Promise<void> {
    await this.fullscreenCtrl.enter();
  }

  async exitFullscreen(): Promise<void> {
    await this.fullscreenCtrl.exit();
  }

  async toggleFullscreen(): Promise<void> {
    await this.fullscreenCtrl.toggle();
  }

  async enterPiP(): Promise<void> {
    await this.pipCtrl.enter();
  }

  async exitPiP(): Promise<void> {
    await this.pipCtrl.exit();
  }

  async togglePiP(): Promise<void> {
    await this.pipCtrl.toggle();
  }

  // ---------------------------------------------------------------------------
  // Theme, Tokens, ClassNames & SlotProps
  // ---------------------------------------------------------------------------

  setTheme(theme: ThemeInput): this {
    if (this._destroyed || this._externalContainer) return this;
    const def = this.resolveTheme(theme);

    const oldContainer = this._container;
    this.teardownUI();

    const newContainer = this.renderThemeContainer(def);

    if (oldContainer && oldContainer.parentNode) {
      oldContainer.parentNode.replaceChild(newContainer, oldContainer);
    } else if (this.el.parentNode) {
      this.el.parentNode.insertBefore(newContainer, this.el);
    }

    this.activeTheme = def;
    this._container = newContainer;
    this.mountUI(def);
    this.syncAllUI();
    this.bus.emit('themechange', { theme: def.name });
    return this;
  }

  setTokens(tokens: MPlayerTokens): this {
    this.currentTokens = { ...tokens };
    this.applyTokens();
    return this;
  }

  setClassNames(classNames: MPlayerClassNames): this {
    this.currentClassNames = { ...classNames };
    this.applySlotStyles();
    return this;
  }

  setSlotProps(slotProps: MPlayerSlotProps): this {
    this.currentSlotProps = { ...slotProps };
    this.applySlotStyles();
    return this;
  }

  // ---------------------------------------------------------------------------
  // Source & Streaming Adapters
  // ---------------------------------------------------------------------------

  async setSource(source: string | SourceItem[], metadata?: MediaMetadataConfig): Promise<void> {
    if (this._destroyed) return;

    this.activeAdapter?.detach();
    this.activeAdapter = null;
    this._hasPlayed = false;
    this._container?.classList.remove('mp-has-played');
    setBoolAttr(this._container, 'data-has-played', false);

    const chosen = this.pickSource(source);
    if (!chosen) return;

    const adapter =
      this.adapters.find((a) => a.canPlay(chosen.src, chosen.type)) ?? this.nativeAdapter;
    this.activeAdapter = adapter;

    await adapter.attach(this.el, chosen.src, this);

    if (metadata) {
      this.mediaSessionCtrl.updateMetadata(metadata);
      this.syncTrackTitleUI(metadata.title);
    }

    this.bus.emit('qualitieschange', { qualities: this.getQualities() });
  }

  getQualities(): QualityLevel[] {
    return this.activeAdapter?.getQualities?.() ?? [];
  }

  getCurrentQuality(): string | number | null {
    return this.activeAdapter?.getCurrentQuality?.() ?? null;
  }

  setQuality(id: string | number): this {
    if (!this.activeAdapter?.setQuality) return this;
    this.activeAdapter.setQuality(id);
    const matched = this.getQualities().find((q) => q.id === id) ?? null;
    this.bus.emit('qualitychange', { quality: matched, id });
    return this;
  }

  /** @internal Called by adapters when async manifest parsing discovers qualities */
  _notifyQualitiesChange(qualities: QualityLevel[]): void {
    this.bus.emit('qualitieschange', { qualities });
  }

  /** @internal Called by adapters when ABR switches quality */
  _notifyQualityChange(quality: QualityLevel | null, id: string | number): void {
    this.bus.emit('qualitychange', { quality, id });
  }

  // ---------------------------------------------------------------------------
  // Subtitles
  // ---------------------------------------------------------------------------

  getSubtitles(): SubtitleTrack[] {
    return this.subtitlesMgr.getTracks();
  }

  getActiveSubtitleIndex(): number {
    return this.subtitlesMgr.getActiveIndex();
  }

  setSubtitle(index: number): this {
    void this.subtitlesMgr.setActive(this.el, index).then((track) => {
      this.syncSubtitleUI();
      this.bus.emit('subtitlechange', {
        track,
        index: this.subtitlesMgr.getActiveIndex(),
      });
    });
    return this;
  }

  toggleSubtitles(): this {
    void this.subtitlesMgr.toggle(this.el).then(({ track, index }) => {
      this.syncSubtitleUI();
      this.bus.emit('subtitlechange', { track, index });
    });
    return this;
  }

  // ---------------------------------------------------------------------------
  // Chapters
  // ---------------------------------------------------------------------------

  getChapters(): ChapterItem[] {
    return this.chaptersMgr.getChapters();
  }

  getCurrentChapter(): ChapterItem | null {
    return this.chaptersMgr.getCurrentChapter();
  }

  seekToChapter(index: number): this {
    const ch = this.chaptersMgr.getChapters()[index];
    if (ch) {
      this.seek(ch.start);
    }
    return this;
  }

  // ---------------------------------------------------------------------------
  // Playlist
  // ---------------------------------------------------------------------------

  getPlaylist(): PlaylistItem[] {
    return this.playlistMgr.getItems();
  }

  getCurrentTrackIndex(): number {
    return this.playlistMgr.getCurrentIndex();
  }

  async setPlaylist(items: PlaylistItem[], startIndex = 0): Promise<void> {
    const first = this.playlistMgr.setItems(items, startIndex);
    this.syncPlaylistButtonsUI();
    this.bus.emit('playlistchange', {
      items: this.playlistMgr.getItems(),
      index: this.playlistMgr.getCurrentIndex(),
    });
    if (first) {
      await this.loadPlaylistItem(first, this.playlistMgr.getCurrentIndex(), false);
    }
  }

  addTrack(item: PlaylistItem): this {
    this.playlistMgr.add(item);
    this.syncPlaylistButtonsUI();
    this.bus.emit('playlistchange', {
      items: this.playlistMgr.getItems(),
      index: this.playlistMgr.getCurrentIndex(),
    });
    return this;
  }

  removeTrack(index: number): this {
    if (this.playlistMgr.remove(index)) {
      this.syncPlaylistButtonsUI();
      this.bus.emit('playlistchange', {
        items: this.playlistMgr.getItems(),
        index: this.playlistMgr.getCurrentIndex(),
      });
    }
    return this;
  }

  async playTrack(index: number): Promise<void> {
    const item = this.playlistMgr.select(index);
    if (!item) return;
    await this.loadPlaylistItem(item, index, true);
  }

  async nextTrack(): Promise<void> {
    const nextIdx = this.playlistMgr.getNextIndex(false);
    if (nextIdx >= 0) {
      await this.playTrack(nextIdx);
    }
  }

  async prevTrack(): Promise<void> {
    if (this.el.currentTime > 3) {
      this.seek(0);
      return;
    }
    const prevIdx = this.playlistMgr.getPrevIndex();
    if (prevIdx >= 0) {
      await this.playTrack(prevIdx);
    }
  }

  getRepeatMode(): RepeatMode {
    return this.playlistMgr.getRepeatMode();
  }

  setRepeatMode(mode: RepeatMode): this {
    this.playlistMgr.setRepeatMode(mode);
    this.bus.emit('repeatmodechange', { mode });
    return this;
  }

  isShuffle(): boolean {
    return this.playlistMgr.isShuffle();
  }

  setShuffle(enabled: boolean): this {
    this.playlistMgr.setShuffle(enabled);
    this.bus.emit('shufflechange', { shuffle: enabled });
    return this;
  }

  // ---------------------------------------------------------------------------
  // Events & Lifecycle
  // ---------------------------------------------------------------------------

  on<K extends MPlayerEventName>(event: K, handler: MPlayerEventHandler<K>): () => void {
    return this.bus.on(event, handler);
  }

  once<K extends MPlayerEventName>(event: K, handler: MPlayerEventHandler<K>): () => void {
    return this.bus.once(event, handler);
  }

  off<K extends MPlayerEventName>(event: K, handler?: MPlayerEventHandler<K>): this {
    this.bus.off(event, handler);
    return this;
  }

  destroy(): void {
    if (this._destroyed) return;
    this._destroyed = true;

    this.bus.emit('destroy', { player: this });

    try {
      this.el.pause();
    } catch {
      // Ignore environments without media playback implementation
    }

    this.teardownUI();
    this.mediaAbort?.abort();
    this.mediaAbort = null;
    this.activeAdapter?.detach();
    this.activeAdapter = null;
    this.fullscreenCtrl.unbind();
    this.pipCtrl.unbind();
    this.mediaSessionCtrl.clear();
    this.subtitlesMgr.clear(this.el);

    const container = this._container;
    if (!this._externalContainer && container && container.parentNode) {
      container.parentNode.replaceChild(this.el, container);
    }
    this._container = null;

    this.el.controls = this.originalAttrs.controls;
    if (this.originalAttrs.playsInline === null) {
      this.el.removeAttribute('playsinline');
    } else {
      this.el.setAttribute('playsinline', this.originalAttrs.playsInline);
    }
    if (this.originalAttrs.preload === null) {
      this.el.removeAttribute('preload');
    } else {
      this.el.setAttribute('preload', this.originalAttrs.preload);
    }
    if (this.originalAttrs.tabIndex === null) {
      this.el.removeAttribute('tabindex');
    } else {
      this.el.setAttribute('tabindex', this.originalAttrs.tabIndex);
    }

    this.bus.clear();
  }

  // ---------------------------------------------------------------------------
  // Private Initialization & Mounting
  // ---------------------------------------------------------------------------

  private init(): void {
    this.el.controls = false;
    if (this.opt.playsInline !== false) {
      this.el.setAttribute('playsinline', '');
    }
    if (this.opt.preload) {
      this.el.preload = this.opt.preload;
    } else if (!this.el.hasAttribute('preload')) {
      this.el.preload = 'metadata';
    }

    if (typeof this.opt.loop === 'boolean') this.el.loop = this.opt.loop;
    if (typeof this.opt.muted === 'boolean') this.el.muted = this.opt.muted;
    if (typeof this.opt.volume === 'number') this.el.volume = clamp(this.opt.volume, 0, 1);
    if (typeof this.opt.playbackRate === 'number') this.el.playbackRate = this.opt.playbackRate;
    if (typeof this.opt.currentTime === 'number' && this.opt.currentTime > 0) {
      this.pendingStartTime = this.opt.currentTime;
    }
    if (this.opt.repeat) this.playlistMgr.setRepeatMode(this.opt.repeat);
    if (typeof this.opt.shuffle === 'boolean') this.playlistMgr.setShuffle(this.opt.shuffle);

    if (this.opt.container) {
      // Headless / React Primitives mode: wire directly onto caller-owned DOM tree
      this._externalContainer = true;
      this.activeTheme = noneTheme;
      this._container = this.opt.container;
    } else {
      const themeDef = this.resolveTheme(this.opt.theme ?? 'basic');
      this.activeTheme = themeDef;
      const container = this.renderThemeContainer(themeDef);
      if (this.el.parentNode) {
        this.el.parentNode.insertBefore(container, this.el);
      }
      this._container = container;
    }

    this.bindMediaEvents();
    this.fullscreenCtrl.bind();
    this.pipCtrl.bind();
    this.mediaSessionCtrl.init(this.opt.mediaSession);
    this.mountUI(this.activeTheme);

    if (this.opt.playlist && this.opt.playlist.length > 0) {
      void this.setPlaylist(this.opt.playlist, this.opt.initialTrackIndex ?? 0);
    } else {
      if (this.opt.src) {
        void this.setSource(
          this.opt.src,
          typeof this.opt.mediaSession === 'object' ? this.opt.mediaSession : undefined,
        );
      }
      this.subtitlesMgr.mount(this.el, this.opt.subtitles);
      void this.loadChapters(this.opt.chapters);
      void this.thumbnailsMgr.load(this.opt.thumbnails);
    }

    this.syncAllUI();

    if (this.opt.autoplay) {
      void this.play();
    }

    this.bus.emit('ready', { player: this });
  }

  private resolveTheme(input: ThemeInput): ThemeDefinition {
    const resolved = getTheme(input);
    if (!resolved) {
      throw new Error(`[MPlayer] Theme "${String(input)}" is not registered.`);
    }
    return resolved;
  }

  private renderThemeContainer(def: ThemeDefinition): HTMLElement {
    const ctx = {
      mediaType: this.mediaType,
      mediaEl: this.el,
      player: this,
    };

    let container: HTMLElement;
    if (typeof def.render === 'function') {
      container = def.render(ctx);
    } else {
      const baseName = def.extends ?? 'none';
      const baseTheme = getTheme(baseName) ?? noneTheme;
      container = baseTheme.render!(ctx);
    }

    if (def.className) {
      for (const cls of splitClasses(def.className)) {
        container.classList.add(cls);
      }
    }

    return container;
  }

  private mountUI(themeDef: ThemeDefinition): void {
    const container = this._container;
    if (!container) return;

    this.uiAbort = new AbortController();
    const { signal } = this.uiAbort;

    container.setAttribute('data-mp-root', '');
    container.setAttribute('data-theme', themeDef.name);
    container.setAttribute('data-media-type', this.mediaType);

    if (this.opt.flexible) {
      container.classList.add('mp-is-flexible');
    }
    if (this.opt.aspectRatio && this.isVideo) {
      container.style.aspectRatio = this.opt.aspectRatio;
    }
    const cssWidth = toCssSize(this.opt.width);
    const cssHeight = toCssSize(this.opt.height);
    if (cssWidth) container.style.width = cssWidth;
    if (cssHeight) container.style.height = cssHeight;

    if (isIOS()) {
      container.classList.add('mp-is-ios');
      container.setAttribute('data-ios', '');
    }

    const refs: UIRefs = {
      mediaWrap: container.querySelector('[data-mp-media]'),
      poster: container.querySelector('[data-mp-poster]'),
      centerPlay: container.querySelector('[data-mp-center-play]'),
      loader: container.querySelector('[data-mp-loader]'),
      subtitles: container.querySelector('[data-mp-subtitles]'),
      controls: container.querySelector('[data-mp-controls]'),
      btnPlay: container.querySelector('[data-mp-play]'),
      btnPrev: container.querySelector('[data-mp-prev]'),
      btnNext: container.querySelector('[data-mp-next]'),
      btnMute: container.querySelector('[data-mp-mute]'),
      btnSpeed: container.querySelector('[data-mp-speed]'),
      btnCC: container.querySelector('[data-mp-cc]'),
      btnPiP: container.querySelector('[data-mp-pip]'),
      btnFullscreen: container.querySelector('[data-mp-fullscreen]'),
      progressEl: container.querySelector('[data-mp-progress]'),
      bufferedEl: container.querySelector('[data-mp-buffered]'),
      progressFillEl: container.querySelector('[data-mp-progress] [data-mp-slider-fill]'),
      progressThumbEl: container.querySelector('[data-mp-progress] [data-mp-slider-thumb]'),
      volumeEl: container.querySelector('[data-mp-volume]'),
      timeWrap: container.querySelector('[data-mp-time]'),
      timeCurrent: container.querySelector('[data-mp-time-current]'),
      timeDuration: container.querySelector('[data-mp-time-duration]'),
      chapterLabel: container.querySelector('[data-mp-chapter-label]'),
      trackTitle: container.querySelector('[data-mp-track-title]'),
      previewEl: container.querySelector('[data-mp-preview]'),
      previewThumb: container.querySelector('[data-mp-preview-thumb]'),
      previewChapter: container.querySelector('[data-mp-preview-chapter]'),
      previewTime: container.querySelector('[data-mp-preview-time]'),
    };
    this.ui = refs;

    // Move media element into theme media slot (unless using external React container)
    if (!this._externalContainer) {
      if (refs.mediaWrap) {
        refs.mediaWrap.appendChild(this.el);
      } else {
        container.prepend(this.el);
      }
    }

    // Apply tokens & slot styles (theme defaults merged with runtime options)
    this.applyTokens();
    this.applySlotStyles();

    // Poster setup
    const posterSrc = this.opt.poster ?? this.el.getAttribute('poster');
    this.syncPosterUI(posterSrc);

    // Sliders
    if (refs.progressEl) {
      this.progressSlider = new Slider({
        el: refs.progressEl,
        label: 'Seek timeline',
        step: 2,
        formatValueText: (pct) => {
          const dur = this.duration;
          return dur > 0
            ? `${formatTime((pct / 100) * dur)} of ${formatTime(dur)}`
            : `${Math.round(pct)}%`;
        },
        onInput: (pct) => {
          if (this.duration > 0) {
            this.el.currentTime = (pct / 100) * this.duration;
            this.syncTimeUI();
          }
        },
        onHover: (pct, rect) => this.updateSeekPreview(pct, rect),
        onLeave: () => this.hideSeekPreview(),
      });
    }

    if (refs.volumeEl) {
      this.volumeSlider = new Slider({
        el: refs.volumeEl,
        label: 'Volume',
        step: 5,
        initialValue: this.el.muted ? 0 : this.el.volume * 100,
        formatValueText: (pct) => `${Math.round(pct)}%`,
        onInput: (pct) => {
          this.volume = pct / 100;
        },
      });
    }

    // Button listeners
    refs.btnPlay?.addEventListener('click', () => void this.togglePlay(), { signal });
    refs.centerPlay?.addEventListener(
      'click',
      () => {
        void this.togglePlay();
        container.focus({ preventScroll: true });
      },
      { signal },
    );
    refs.poster?.addEventListener(
      'click',
      () => {
        void this.play();
        container.focus({ preventScroll: true });
      },
      { signal },
    );
    refs.mediaWrap?.addEventListener(
      'click',
      () => {
        void this.togglePlay();
        container.focus({ preventScroll: true });
      },
      { signal },
    );
    refs.mediaWrap?.addEventListener(
      'dblclick',
      () => {
        if (this.isVideo) void this.toggleFullscreen();
      },
      { signal },
    );
    refs.btnPrev?.addEventListener('click', () => void this.prevTrack(), { signal });
    refs.btnNext?.addEventListener('click', () => void this.nextTrack(), { signal });
    refs.btnMute?.addEventListener('click', () => this.toggleMute(), { signal });
    refs.btnSpeed?.addEventListener('click', () => this.cyclePlaybackRate(), { signal });
    refs.btnCC?.addEventListener('click', () => this.toggleSubtitles(), { signal });
    refs.btnPiP?.addEventListener('click', () => void this.togglePiP(), { signal });
    refs.btnFullscreen?.addEventListener('click', () => void this.toggleFullscreen(), { signal });

    if (refs.btnPiP) {
      refs.btnPiP.hidden = !this.pipCtrl.isSupported;
    }

    // Controls activity & focus tracking (sync both classes & data-* attributes)
    const activateControls = () => {
      container.classList.add('mp-is-active');
      setBoolAttr(container, 'data-active', true);
      if (this.activeTimer) clearTimeout(this.activeTimer);
      this.activeTimer = setTimeout(() => {
        container.classList.remove('mp-is-active');
        setBoolAttr(container, 'data-active', false);
      }, this.opt.controlsHideDelay ?? 2400);
    };

    container.addEventListener('pointermove', activateControls, { signal });
    container.addEventListener('pointerdown', activateControls, { signal });
    container.addEventListener(
      'pointerleave',
      () => {
        if (this.activeTimer) clearTimeout(this.activeTimer);
        container.classList.remove('mp-is-active');
        setBoolAttr(container, 'data-active', false);
      },
      { signal },
    );
    container.addEventListener(
      'focusin',
      () => {
        container.classList.add('mp-is-focus-within');
        setBoolAttr(container, 'data-focus-within', true);
      },
      { signal },
    );
    container.addEventListener(
      'focusout',
      (e) => {
        if (!container.contains(e.relatedTarget as Node | null)) {
          container.classList.remove('mp-is-focus-within');
          setBoolAttr(container, 'data-focus-within', false);
        }
      },
      { signal },
    );

    // Context menu
    if (this.opt.contextMenu !== false) {
      this.contextMenu = new ContextMenu(this, () => this.buildContextMenuItems());
      container.addEventListener(
        'contextmenu',
        (e: MouseEvent) => {
          e.preventDefault();
          this.contextMenu?.show(e);
          this.bus.emit('contextmenu', { event: e });
        },
        { signal },
      );
    }

    // Keyboard shortcuts
    this.keyboardCtrl.bind(container);

    // ResizeObserver for programmatic resize events + data-size attribute
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const { width, height } = entry.contentRect;
        const tier = getSizeTier(width);
        if (tier !== this.lastSizeTier) {
          this.lastSizeTier = tier;
          container.setAttribute('data-size', tier);
        }
        this.bus.emit('resize', { width, height, tier });
      });
      this.resizeObserver.observe(container);
    }

    // Optional custom theme mount hook
    const cleanup = themeDef.mount?.({
      container,
      mediaType: this.mediaType,
      player: this,
    });
    if (typeof cleanup === 'function') {
      this.themeCleanup = cleanup;
    }
  }

  private teardownUI(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    this.clearAppliedSlotStyles();
    this.themeCleanup?.();
    this.themeCleanup = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.keyboardCtrl.unbind();
    this.progressSlider?.destroy();
    this.progressSlider = null;
    this.volumeSlider?.destroy();
    this.volumeSlider = null;
    this.contextMenu?.destroy();
    this.contextMenu = null;
    this.uiAbort?.abort();
    this.uiAbort = null;
    this.ui = null;
    this.lastSizeTier = null;
  }

  private applyTokens(): void {
    if (!this._container) return;
    const merged: MPlayerTokens = {
      ...(this.activeTheme.tokens ?? {}),
      ...this.currentTokens,
    };
    for (const [key, value] of Object.entries(merged)) {
      const prop = key.startsWith('--') ? key : `--mp-${key}`;
      this._container.style.setProperty(prop, value);
    }
  }

  private clearAppliedSlotStyles(): void {
    for (const entry of this.appliedSlotStyles) {
      for (const cls of entry.classes) {
        entry.el.classList.remove(cls);
      }
      for (const key of entry.styleKeys) {
        entry.el.style.removeProperty(key);
      }
    }
    this.appliedSlotStyles = [];
  }

  private getSlotElement(slot: MPlayerSlot): HTMLElement | null {
    if (!this.ui) return null;
    switch (slot) {
      case 'root':
        return this._container;
      case 'media':
        return this.ui.mediaWrap;
      case 'poster':
        return this.ui.poster;
      case 'centerPlay':
        return this.ui.centerPlay;
      case 'loader':
        return this.ui.loader;
      case 'subtitles':
        return this.ui.subtitles;
      case 'controls':
        return this.ui.controls;
      case 'playButton':
        return this.ui.btnPlay;
      case 'prevButton':
        return this.ui.btnPrev;
      case 'nextButton':
        return this.ui.btnNext;
      case 'muteButton':
        return this.ui.btnMute;
      case 'volumeSlider':
        return this.ui.volumeEl;
      case 'progressSlider':
        return this.ui.progressEl;
      case 'buffered':
        return this.ui.bufferedEl;
      case 'progressFill':
        return this.ui.progressFillEl;
      case 'progressThumb':
        return this.ui.progressThumbEl;
      case 'preview':
        return this.ui.previewEl;
      case 'time':
        return this.ui.timeWrap;
      case 'chapterLabel':
        return this.ui.chapterLabel;
      case 'trackTitle':
        return this.ui.trackTitle;
      case 'speedButton':
        return this.ui.btnSpeed;
      case 'ccButton':
        return this.ui.btnCC;
      case 'pipButton':
        return this.ui.btnPiP;
      case 'fullscreenButton':
        return this.ui.btnFullscreen;
    }
  }

  private applySlotStyles(): void {
    this.clearAppliedSlotStyles();
    if (!this.ui) return;

    const allSlots = new Set<MPlayerSlot>([
      ...(Object.keys(this.activeTheme.classNames ?? {}) as MPlayerSlot[]),
      ...(Object.keys(this.activeTheme.slotProps ?? {}) as MPlayerSlot[]),
      ...(Object.keys(this.currentClassNames) as MPlayerSlot[]),
      ...(Object.keys(this.currentSlotProps) as MPlayerSlot[]),
    ]);

    for (const slot of allSlots) {
      const el = this.getSlotElement(slot);
      if (!el) continue;

      const themeSlot: SlotStyleProps | undefined = this.activeTheme.slotProps?.[slot];
      const userSlot: SlotStyleProps | undefined = this.currentSlotProps[slot];

      const classes = [
        ...splitClasses(this.activeTheme.classNames?.[slot]),
        ...splitClasses(themeSlot?.className),
        ...splitClasses(this.currentClassNames[slot]),
        ...splitClasses(userSlot?.className),
      ];

      const addedClasses: string[] = [];
      for (const cls of classes) {
        if (!el.classList.contains(cls)) {
          el.classList.add(cls);
          addedClasses.push(cls);
        }
      }

      const mergedStyle: Record<string, string | number | undefined> = {
        ...(themeSlot?.style ?? {}),
        ...(userSlot?.style ?? {}),
      };
      const addedStyleKeys: string[] = [];
      for (const [prop, val] of Object.entries(mergedStyle)) {
        if (val === undefined) continue;
        const cssProp = prop.startsWith('--')
          ? prop
          : prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        el.style.setProperty(cssProp, String(val));
        addedStyleKeys.push(cssProp);
      }

      if (addedClasses.length > 0 || addedStyleKeys.length > 0) {
        this.appliedSlotStyles.push({ el, classes: addedClasses, styleKeys: addedStyleKeys });
      }
    }
  }

  private bindMediaEvents(): void {
    this.mediaAbort?.abort();
    this.mediaAbort = new AbortController();
    const { signal } = this.mediaAbort;

    for (const eventName of NATIVE_MEDIA_EVENTS) {
      this.el.addEventListener(
        eventName,
        (e: Event) => {
          this.handleMediaEvent(eventName, e);
          this.bus.emit(eventName, e);
        },
        { signal },
      );
    }
  }

  private handleMediaEvent(eventName: (typeof NATIVE_MEDIA_EVENTS)[number], _e: Event): void {
    switch (eventName) {
      case 'loadedmetadata':
      case 'durationchange':
        if (this.pendingStartTime !== null && this.duration > 0) {
          this.el.currentTime = clamp(this.pendingStartTime, 0, this.duration);
          this.pendingStartTime = null;
        }
        this.renderChapterMarkers();
        this.syncTimeUI();
        this.syncBufferedUI();
        break;
      case 'play':
        this._hasPlayed = true;
        this._container?.classList.add('mp-has-played');
        setBoolAttr(this._container, 'data-has-played', true);
        this.syncPlayStateUI();
        this.mediaSessionCtrl.updatePlaybackState('playing');
        break;
      case 'playing':
        this._container?.classList.remove('mp-is-buffering');
        setBoolAttr(this._container, 'data-buffering', false);
        this.syncPlayStateUI();
        break;
      case 'pause':
        this.syncPlayStateUI();
        this.mediaSessionCtrl.updatePlaybackState('paused');
        break;
      case 'waiting':
        this._container?.classList.add('mp-is-buffering');
        setBoolAttr(this._container, 'data-buffering', true);
        break;
      case 'canplay':
      case 'canplaythrough':
      case 'seeked':
        this._container?.classList.remove('mp-is-buffering');
        setBoolAttr(this._container, 'data-buffering', false);
        this.syncBufferedUI();
        break;
      case 'progress':
      case 'loadeddata':
        this.syncBufferedUI();
        break;
      case 'timeupdate':
        this.syncTimeUI();
        this.syncChapterState();
        this.syncSubtitleCueText();
        this.mediaSessionCtrl.updatePositionState(
          this.duration,
          this.el.currentTime,
          this.el.playbackRate,
        );
        break;
      case 'volumechange':
        this.syncVolumeUI();
        break;
      case 'ratechange':
        this.syncSpeedUI();
        break;
      case 'ended':
        this.syncPlayStateUI();
        this.handleTrackEnded();
        break;
      default:
        break;
    }
  }

  // ---------------------------------------------------------------------------
  // Private UI Synchronization Helpers
  // ---------------------------------------------------------------------------

  private syncAllUI(): void {
    this.syncPlayStateUI();
    this.syncTimeUI();
    this.syncBufferedUI();
    this.syncVolumeUI();
    this.syncSpeedUI();
    this.syncSubtitleUI();
    this.syncPlaylistButtonsUI();
    this.syncFullscreenButton(this.isFullscreen);
    this.renderChapterMarkers();
    if (this._hasPlayed) {
      this._container?.classList.add('mp-has-played');
      setBoolAttr(this._container, 'data-has-played', true);
    }
    const metaTitle =
      this.playlistMgr.getCurrentItem()?.title ??
      (typeof this.opt.mediaSession === 'object' ? this.opt.mediaSession.title : undefined);
    if (metaTitle) {
      this.syncTrackTitleUI(metaTitle);
    }
  }

  private syncPlayStateUI(): void {
    const isPlaying = !this.el.paused && !this.el.ended;
    this._container?.classList.toggle('mp-is-playing', isPlaying);
    setBoolAttr(this._container, 'data-playing', isPlaying);
    setBoolAttr(this._container, 'data-paused', !isPlaying);

    if (this.ui?.btnPlay) {
      if (!this.ui.btnPlay.hasAttribute('data-mp-custom-content')) {
        this.ui.btnPlay.innerHTML = isPlaying ? ICONS.pause : ICONS.play;
      }
      this.ui.btnPlay.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
      setBoolAttr(this.ui.btnPlay, 'data-playing', isPlaying);
    }
    if (this.ui?.centerPlay) {
      if (!this.ui.centerPlay.hasAttribute('data-mp-custom-content')) {
        this.ui.centerPlay.innerHTML = isPlaying ? ICONS.pause : ICONS.play;
      }
      this.ui.centerPlay.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
      setBoolAttr(this.ui.centerPlay, 'data-playing', isPlaying);
    }
  }

  private syncTimeUI(): void {
    const dur = this.duration;
    const cur = this.el.currentTime || 0;
    if (this.ui?.timeCurrent) {
      this.ui.timeCurrent.textContent = formatTime(cur);
    }
    if (this.ui?.timeDuration) {
      this.ui.timeDuration.textContent = formatTime(dur);
    }
    if (this.progressSlider && !this.progressSlider.isDragging) {
      const pct = dur > 0 ? (cur / dur) * 100 : 0;
      this.progressSlider.setValue(pct);
    }
  }

  private syncBufferedUI(): void {
    if (this.ui?.bufferedEl) {
      this.ui.bufferedEl.style.width = `${this.bufferedPercent}%`;
    }
  }

  private syncVolumeUI(): void {
    const muted = this.el.muted || this.el.volume === 0;
    setBoolAttr(this._container, 'data-muted', muted);
    if (this.ui?.btnMute) {
      if (!this.ui.btnMute.hasAttribute('data-mp-custom-content')) {
        this.ui.btnMute.innerHTML = muted
          ? ICONS.volumeMuted
          : this.el.volume < 0.5
            ? ICONS.volumeLow
            : ICONS.volumeHigh;
      }
      this.ui.btnMute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
      this.ui.btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
      setBoolAttr(this.ui.btnMute, 'data-muted', muted);
    }
    if (this.volumeSlider && !this.volumeSlider.isDragging) {
      this.volumeSlider.setValue(muted ? 0 : this.el.volume * 100);
    }
  }

  private syncSpeedUI(): void {
    if (this.ui?.btnSpeed && !this.ui.btnSpeed.hasAttribute('data-mp-custom-content')) {
      const rate = Number(this.el.playbackRate.toFixed(2));
      this.ui.btnSpeed.textContent = `${rate}x`;
    }
  }

  private syncFullscreenButton(active: boolean): void {
    if (!this.ui?.btnFullscreen) return;
    if (!this.ui.btnFullscreen.hasAttribute('data-mp-custom-content')) {
      this.ui.btnFullscreen.innerHTML = active ? ICONS.exitFullscreen : ICONS.fullscreen;
    }
    this.ui.btnFullscreen.setAttribute(
      'aria-label',
      active ? 'Exit fullscreen' : 'Fullscreen',
    );
    this.ui.btnFullscreen.setAttribute('aria-pressed', active ? 'true' : 'false');
    setBoolAttr(this.ui.btnFullscreen, 'data-fullscreen', active);
  }

  private syncPosterUI(posterSrc: string | null | undefined): void {
    if (!this.ui?.poster) return;
    if (posterSrc) {
      this.ui.poster.style.backgroundImage = `url("${posterSrc.replace(/"/g, '\\"')}")`;
      this.ui.poster.hidden = false;
    } else {
      this.ui.poster.style.backgroundImage = '';
      this.ui.poster.hidden = true;
    }
  }

  private syncSubtitleUI(): void {
    if (this.ui?.btnCC) {
      const tracks = this.subtitlesMgr.getTracks();
      this.ui.btnCC.hidden = tracks.length === 0;
      const active = this.subtitlesMgr.getActiveIndex() >= 0;
      this.ui.btnCC.setAttribute('aria-pressed', active ? 'true' : 'false');
      setBoolAttr(this.ui.btnCC, 'data-active', active);
    }
    this.syncSubtitleCueText();
  }

  private syncSubtitleCueText(): void {
    if (!this.ui?.subtitles) return;
    const text = this.subtitlesMgr.getActiveCueText(this.el.currentTime);
    if (!text) {
      this.ui.subtitles.innerHTML = '';
    } else {
      this.ui.subtitles.innerHTML = `<span class="mp-subtitles-cue">${escapeHtml(text)}</span>`;
    }
  }

  private syncPlaylistButtonsUI(): void {
    const hasMultiple = this.playlistMgr.getItems().length > 1;
    if (this.ui?.btnPrev) this.ui.btnPrev.hidden = !hasMultiple;
    if (this.ui?.btnNext) this.ui.btnNext.hidden = !hasMultiple;
  }

  private syncTrackTitleUI(title?: string): void {
    if (this.ui?.trackTitle && title) {
      this.ui.trackTitle.textContent = title;
    }
  }

  private syncChapterState(): void {
    const result = this.chaptersMgr.updateTime(this.el.currentTime);
    if (this.ui?.chapterLabel) {
      this.ui.chapterLabel.textContent = result.chapter?.title ?? '';
    }
    if (result.changed) {
      this.bus.emit('chapterchange', {
        chapter: result.chapter,
        index: result.index,
      });
    }
  }

  private async loadChapters(input: ChapterItem[] | string | undefined): Promise<void> {
    const chapters = await this.chaptersMgr.load(input);
    this.renderChapterMarkers();
    this.syncChapterState();
    this.bus.emit('chaptersloaded', { chapters });
  }

  private renderChapterMarkers(): void {
    if (!this.progressSlider) return;
    const dur = this.duration;
    const chapters = this.chaptersMgr.getChapters();
    if (dur <= 0 || chapters.length <= 1) {
      this.progressSlider.setMarkers([]);
      return;
    }
    const percents = chapters.map((c) => (c.start / dur) * 100);
    this.progressSlider.setMarkers(percents);
  }

  private updateSeekPreview(percent: number, rect: DOMRect): void {
    const preview = this.ui?.previewEl;
    if (!preview) return;
    const dur = this.duration;
    if (dur <= 0) {
      this.hideSeekPreview();
      return;
    }

    const hoverTime = (percent / 100) * dur;
    if (this.ui?.previewTime) {
      this.ui.previewTime.textContent = formatTime(hoverTime);
    }

    if (this.ui?.previewChapter) {
      const { chapter } = this.chaptersMgr.getChapterAt(hoverTime);
      this.ui.previewChapter.textContent = chapter?.title ?? '';
    }

    if (this.ui?.previewThumb) {
      const thumb = this.thumbnailsMgr.getThumbnailAt(hoverTime);
      if (thumb) {
        this.ui.previewThumb.hidden = false;
        this.ui.previewThumb.style.backgroundImage = `url("${thumb.url.replace(/"/g, '\\"')}")`;
        if (thumb.w && thumb.h) {
          this.ui.previewThumb.style.width = `${thumb.w}px`;
          this.ui.previewThumb.style.height = `${thumb.h}px`;
          this.ui.previewThumb.style.backgroundPosition = `-${thumb.x ?? 0}px -${thumb.y ?? 0}px`;
          this.ui.previewThumb.style.backgroundSize = 'auto';
        } else {
          this.ui.previewThumb.style.width = '160px';
          this.ui.previewThumb.style.height = '90px';
          this.ui.previewThumb.style.backgroundPosition = 'center';
          this.ui.previewThumb.style.backgroundSize = 'cover';
        }
      } else {
        this.ui.previewThumb.hidden = true;
      }
    }

    preview.classList.add('mp-is-visible');
    const previewWidth = preview.offsetWidth || 80;
    const half = previewWidth / 2;
    const rawLeft = (percent / 100) * rect.width;
    const clampedLeft = clamp(rawLeft, half, Math.max(half, rect.width - half));
    preview.style.left = `${clampedLeft}px`;
  }

  private hideSeekPreview(): void {
    this.ui?.previewEl?.classList.remove('mp-is-visible');
  }

  private cyclePlaybackRate(): void {
    const rates = this.playbackRates;
    const idx = rates.findIndex((r) => Math.abs(r - this.el.playbackRate) < 0.01);
    const next = rates[(idx + 1) % rates.length] ?? 1;
    this.playbackRate = next;
  }

  private async loadPlaylistItem(
    item: PlaylistItem,
    index: number,
    autoPlay: boolean,
  ): Promise<void> {
    this.syncPosterUI(item.poster ?? this.opt.poster);
    await this.setSource(item.src, {
      title: item.title,
      artist: item.artist,
      album: item.album,
      artwork: item.artwork,
    });
    this.subtitlesMgr.mount(this.el, item.subtitles);
    this.syncSubtitleUI();
    await this.loadChapters(item.chapters);
    await this.thumbnailsMgr.load(item.thumbnails);

    this.bus.emit('trackchange', { item, index });
    if (autoPlay) {
      await this.play();
    }
  }

  private handleTrackEnded(): void {
    const items = this.playlistMgr.getItems();
    if (items.length === 0) return;

    const nextIdx = this.playlistMgr.getNextIndex(true);
    if (nextIdx >= 0) {
      if (
        nextIdx === this.playlistMgr.getCurrentIndex() &&
        this.playlistMgr.getRepeatMode() === 'one'
      ) {
        this.seek(0);
        void this.play();
      } else {
        void this.playTrack(nextIdx);
      }
    }
  }

  private pickSource(source: string | SourceItem[]): SourceItem | null {
    if (typeof source === 'string') {
      return { src: source };
    }
    if (source.length === 0) return null;
    for (const candidate of source) {
      if (this.adapters.some((a) => a.canPlay(candidate.src, candidate.type))) {
        return candidate;
      }
      if (!candidate.type || this.el.canPlayType(candidate.type) !== '') {
        return candidate;
      }
    }
    return source[0] ?? null;
  }

  private buildContextMenuItems(): ContextMenuItem[] {
    if (Array.isArray(this.opt.contextMenu)) {
      return this.opt.contextMenu;
    }

    const items: ContextMenuItem[] = [
      {
        label: this.paused ? 'Play' : 'Pause',
        shortcut: 'Space',
        action: () => void this.togglePlay(),
      },
      {
        label: this.muted ? 'Unmute' : 'Mute',
        shortcut: 'M',
        action: () => this.toggleMute(),
      },
      {
        label: 'Loop',
        checked: this.loop,
        action: () => {
          this.loop = !this.loop;
        },
      },
      { divider: true },
      {
        label: `Playback Speed (${Number(this.playbackRate.toFixed(2))}x)`,
        children: this.playbackRates.map((rate) => ({
          label: rate === 1 ? 'Normal (1x)' : `${rate}x`,
          checked: Math.abs(this.playbackRate - rate) < 0.01,
          action: () => {
            this.playbackRate = rate;
          },
        })),
      },
    ];

    const subtitles = this.getSubtitles();
    if (subtitles.length > 0) {
      const activeIdx = this.getActiveSubtitleIndex();
      items.push({
        label: 'Subtitles',
        children: [
          {
            label: 'Off',
            checked: activeIdx === -1,
            action: () => this.setSubtitle(-1),
          },
          ...subtitles.map((t, idx) => ({
            label: t.label,
            checked: activeIdx === idx,
            action: () => this.setSubtitle(idx),
          })),
        ],
      });
    }

    const qualities = this.getQualities();
    if (qualities.length > 0) {
      const currentQ = this.getCurrentQuality();
      items.push({
        label: 'Quality',
        children: qualities.map((q) => ({
          label: q.label,
          checked: currentQ === q.id,
          action: () => this.setQuality(q.id),
        })),
      });
    }

    if (this.isVideo) {
      items.push({ divider: true });
      if (this.pipCtrl.isSupported) {
        items.push({
          label: this.isPiP ? 'Exit Picture-in-Picture' : 'Picture-in-Picture',
          shortcut: 'P',
          action: () => void this.togglePiP(),
        });
      }
      items.push({
        label: this.isFullscreen ? 'Exit Fullscreen' : 'Fullscreen',
        shortcut: 'F',
        action: () => void this.toggleFullscreen(),
      });
    }

    items.push(
      { divider: true },
      {
        label: '@dohoons/mplayer',
        disabled: true,
      },
    );

    return items;
  }
}
