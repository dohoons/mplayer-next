import type { IMPlayer, MediaMetadataConfig } from '../types';

export class MediaSessionController {
  private enabled = false;

  constructor(private player: IMPlayer) {}

  get isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'mediaSession' in navigator;
  }

  init(config: boolean | MediaMetadataConfig | undefined): void {
    if (config === false || !this.isSupported) {
      this.enabled = false;
      return;
    }
    this.enabled = true;
    this.bindActionHandlers();
    if (typeof config === 'object' && config !== null) {
      this.updateMetadata(config);
    }
  }

  updateMetadata(metadata?: MediaMetadataConfig): void {
    if (!this.enabled || !this.isSupported || !metadata) return;
    if (typeof MediaMetadata === 'undefined') return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: metadata.title ?? '',
        artist: metadata.artist ?? '',
        album: metadata.album ?? '',
        artwork: metadata.artwork ?? [],
      });
    } catch {
      // Ignore environments with partial MediaSession support
    }
  }

  updatePlaybackState(state: MediaSessionPlaybackState): void {
    if (!this.enabled || !this.isSupported) return;
    try {
      navigator.mediaSession.playbackState = state;
    } catch {
      // Ignore
    }
  }

  updatePositionState(duration: number, position: number, playbackRate: number): void {
    if (!this.enabled || !this.isSupported) return;
    if (typeof navigator.mediaSession.setPositionState !== 'function') return;
    if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(position)) return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        position: Math.min(Math.max(0, position), duration),
        playbackRate: playbackRate > 0 ? playbackRate : 1,
      });
    } catch {
      // Ignore invalid position states
    }
  }

  clear(): void {
    if (!this.enabled || !this.isSupported) return;
    const actions: MediaSessionAction[] = [
      'play',
      'pause',
      'stop',
      'seekbackward',
      'seekforward',
      'seekto',
      'previoustrack',
      'nexttrack',
    ];
    for (const action of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, null);
      } catch {
        // Ignore unsupported actions
      }
    }
    this.enabled = false;
  }

  private bindActionHandlers(): void {
    const safeSet = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Some browsers don't support all MediaSession actions
      }
    };

    safeSet('play', () => {
      void this.player.play();
    });
    safeSet('pause', () => {
      this.player.pause();
    });
    safeSet('stop', () => {
      this.player.stop();
    });
    safeSet('seekbackward', (details) => {
      this.player.seekBy(-(details.seekOffset ?? 10));
    });
    safeSet('seekforward', (details) => {
      this.player.seekBy(details.seekOffset ?? 10);
    });
    safeSet('seekto', (details) => {
      if (typeof details.seekTime === 'number') {
        this.player.seek(details.seekTime);
      }
    });
    safeSet('previoustrack', () => {
      void this.player.prevTrack();
    });
    safeSet('nexttrack', () => {
      void this.player.nextTrack();
    });
  }
}
