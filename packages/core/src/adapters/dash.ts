import type { IMPlayer, QualityLevel, SourceAdapter } from '../types';

export interface DashBitrateInfo {
  qualityIndex: number;
  height?: number;
  width?: number;
  bitrate?: number;
}

export interface DashPlayerLike {
  initialize(view: HTMLMediaElement, source: string, autoPlay: boolean): void;
  reset(): void;
  on?(event: string, listener: (...args: any[]) => void): void;
  getBitrateInfoListFor?(type: string): DashBitrateInfo[];
  setQualityFor?(type: string, value: number): void;
  updateSettings?(settings: Record<string, unknown>): void;
}

export interface DashJsLike {
  MediaPlayer(): { create(): DashPlayerLike };
}

export interface DashAdapterOptions {
  /** Pass `dashjs` namespace or lazy loader `() => import('dashjs')` */
  dashjs?: DashJsLike | (() => Promise<DashJsLike>);
  autoPlay?: boolean;
}

/**
 * Zero-dependency MPEG-DASH adapter via injected `dashjs`.
 */
export function createDashAdapter(options: DashAdapterOptions = {}): SourceAdapter {
  let instance: DashPlayerLike | null = null;
  let qualities: QualityLevel[] = [];
  let currentQualityId: string | number | null = 'auto';

  const isDashUrl = (src: string, mimeType?: string): boolean => {
    if (mimeType && /dash\+xml|mpd/i.test(mimeType)) return true;
    return /\.mpd(\?.*)?(#.*)?$/i.test(src);
  };

  return {
    name: 'dash',

    canPlay(src: string, mimeType?: string): boolean {
      return isDashUrl(src, mimeType);
    },

    async attach(media: HTMLMediaElement, src: string, player: IMPlayer): Promise<void> {
      this.detach();
      qualities = [];
      currentQualityId = 'auto';

      const dashModule =
        typeof options.dashjs === 'function' ? await options.dashjs() : options.dashjs;

      if (!dashModule) {
        media.src = src;
        media.load();
        return;
      }

      const dash = dashModule.MediaPlayer().create();
      instance = dash;

      dash.on?.('streamInitialized', () => {
        const list = dash.getBitrateInfoListFor?.('video') ?? [];
        qualities = [
          { id: -1, label: 'Auto' },
          ...list.map((b) => ({
            id: b.qualityIndex,
            label: b.height ? `${b.height}p` : `${Math.round((b.bitrate ?? 0) / 1000)}kbps`,
            height: b.height,
            width: b.width,
            bitrate: b.bitrate,
          })),
        ];
        currentQualityId = -1;
        (player as any)._notifyQualitiesChange?.(qualities);
      });

      dash.initialize(media, src, Boolean(options.autoPlay));
    },

    detach(): void {
      if (instance) {
        instance.reset();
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
      if (numeric === -1) {
        instance.updateSettings?.({ streaming: { abr: { autoSwitchBitrate: { video: true } } } });
        currentQualityId = -1;
        return;
      }
      if (Number.isFinite(numeric)) {
        instance.updateSettings?.({ streaming: { abr: { autoSwitchBitrate: { video: false } } } });
        instance.setQualityFor?.('video', numeric);
        currentQualityId = numeric;
      }
    },
  };
}
