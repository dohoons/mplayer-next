import type { IMPlayer, QualityLevel, SourceAdapter } from '../types';

export interface HlsLikeLevel {
  height?: number;
  width?: number;
  bitrate?: number;
  name?: string;
}

export interface HlsLikeInstance {
  loadSource(url: string): void;
  attachMedia(media: HTMLMediaElement): void;
  destroy(): void;
  on(event: string, listener: (...args: any[]) => void): void;
  levels?: HlsLikeLevel[];
  currentLevel: number;
  nextLevel?: number;
}

export interface HlsLikeConstructor {
  new (config?: Record<string, unknown>): HlsLikeInstance;
  isSupported(): boolean;
  Events?: {
    MANIFEST_PARSED?: string;
    LEVEL_SWITCHED?: string;
  };
}

export interface HlsAdapterOptions {
  /** Pass `Hls` class from `hls.js` or a lazy loader `() => import('hls.js').then(m => m.default)` */
  Hls?: HlsLikeConstructor | (() => Promise<HlsLikeConstructor>);
  /** Custom hls.js constructor configuration */
  hlsConfig?: Record<string, unknown>;
  /** Prefer hls.js over Safari native HLS (default: false) */
  preferHlsJs?: boolean;
}

/**
 * Zero-dependency HLS adapter.
 * Automatically uses Safari native HLS when supported, or delegates to an injected `hls.js` instance.
 */
export function createHlsAdapter(options: HlsAdapterOptions = {}): SourceAdapter {
  let instance: HlsLikeInstance | null = null;
  let qualities: QualityLevel[] = [];
  let currentQualityId: string | number | null = 'auto';

  const isHlsUrl = (src: string, mimeType?: string): boolean => {
    if (mimeType && /mpegurl|m3u8/i.test(mimeType)) return true;
    return /\.m3u8(\?.*)?(#.*)?$/i.test(src);
  };

  return {
    name: 'hls',

    canPlay(src: string, mimeType?: string): boolean {
      return isHlsUrl(src, mimeType);
    },

    async attach(media: HTMLMediaElement, src: string, player: IMPlayer): Promise<void> {
      this.detach();
      qualities = [];
      currentQualityId = 'auto';

      const supportsNative =
        !options.preferHlsJs && Boolean(media.canPlayType('application/vnd.apple.mpegurl'));

      if (supportsNative) {
        media.src = src;
        media.load();
        return;
      }

      const HlsCtor =
        typeof options.Hls === 'function' && !('isSupported' in options.Hls)
          ? await (options.Hls as () => Promise<HlsLikeConstructor>)()
          : (options.Hls as HlsLikeConstructor | undefined);

      if (!HlsCtor || !HlsCtor.isSupported()) {
        // Fallback to native src attempt
        media.src = src;
        media.load();
        return;
      }

      const hls = new HlsCtor(options.hlsConfig);
      instance = hls;

      const manifestEvent = HlsCtor.Events?.MANIFEST_PARSED ?? 'hlsManifestParsed';
      const levelSwitchedEvent = HlsCtor.Events?.LEVEL_SWITCHED ?? 'hlsLevelSwitched';

      hls.on(manifestEvent, () => {
        const levels = hls.levels ?? [];
        qualities = [
          { id: -1, label: 'Auto' },
          ...levels.map((lvl, idx) => ({
            id: idx,
            label: lvl.name || (lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`),
            height: lvl.height,
            width: lvl.width,
            bitrate: lvl.bitrate,
          })),
        ];
        currentQualityId = -1;
        // Notify player via internal dispatch if available
        (player as any)._notifyQualitiesChange?.(qualities);
      });

      hls.on(levelSwitchedEvent, (_evt: unknown, data: { level?: number }) => {
        if (typeof data?.level === 'number') {
          const matched = qualities.find((q) => q.id === data.level) ?? null;
          (player as any)._notifyQualityChange?.(matched, data.level);
        }
      });

      hls.loadSource(src);
      hls.attachMedia(media);
    },

    detach(): void {
      if (instance) {
        instance.destroy();
        instance = null;
      }
      qualities = [];
      currentQualityId = null;
    },

    getQualities(): QualityLevel[] {
      return qualities.slice();
    },

    getCurrentQuality(): string | number | null {
      return currentQualityId;
    },

    setQuality(id: string | number): void {
      if (!instance) return;
      const numeric = Number(id);
      if (Number.isFinite(numeric)) {
        instance.currentLevel = numeric;
        currentQualityId = numeric;
      }
    },
  };
}
