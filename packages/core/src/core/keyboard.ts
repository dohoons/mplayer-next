import type { IMPlayer, KeyboardConfig } from '../types';

const DEFAULT_CONFIG: Required<KeyboardConfig> = {
  enabled: true,
  seekStep: 5,
  seekStepLarge: 10,
  volumeStep: 0.05,
};

export class KeyboardController {
  private config: Required<KeyboardConfig>;
  private abortController: AbortController | null = null;

  constructor(
    private player: IMPlayer,
    config?: boolean | KeyboardConfig,
  ) {
    if (config === false) {
      this.config = { ...DEFAULT_CONFIG, enabled: false };
    } else if (typeof config === 'object') {
      this.config = { ...DEFAULT_CONFIG, ...config };
    } else {
      this.config = { ...DEFAULT_CONFIG };
    }
  }

  bind(container: HTMLElement): void {
    this.unbind();
    if (!this.config.enabled) return;

    this.abortController = new AbortController();
    const { signal } = this.abortController;

    container.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        // Do not hijack typing inside inputs or contenteditable elements
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        ) {
          return;
        }
        // Let slider elements handle their own Left/Right/Home/End keys
        const isSlider = target?.getAttribute('role') === 'slider';

        if (e.metaKey || e.ctrlKey || e.altKey) return;

        const key = e.key.toLowerCase();

        switch (key) {
          case ' ':
          case 'k':
            e.preventDefault();
            void this.player.togglePlay();
            break;
          case 'f':
            if (this.player.isVideo) {
              e.preventDefault();
              void this.player.toggleFullscreen();
            }
            break;
          case 'm':
            e.preventDefault();
            this.player.toggleMute();
            break;
          case 'p':
            if (this.player.isVideo) {
              e.preventDefault();
              void this.player.togglePiP();
            }
            break;
          case 'c':
            e.preventDefault();
            this.player.toggleSubtitles();
            break;
          case 'j':
            e.preventDefault();
            this.player.seekBy(-this.config.seekStepLarge);
            break;
          case 'l':
            e.preventDefault();
            this.player.seekBy(this.config.seekStepLarge);
            break;
          case 'arrowleft':
            if (isSlider) return;
            e.preventDefault();
            this.player.seekBy(-this.config.seekStep);
            break;
          case 'arrowright':
            if (isSlider) return;
            e.preventDefault();
            this.player.seekBy(this.config.seekStep);
            break;
          case 'arrowup':
            e.preventDefault();
            this.player.volume = Math.min(1, Number((this.player.volume + this.config.volumeStep).toFixed(2)));
            break;
          case 'arrowdown':
            e.preventDefault();
            this.player.volume = Math.max(0, Number((this.player.volume - this.config.volumeStep).toFixed(2)));
            break;
          case 'n':
            if (e.shiftKey) {
              e.preventDefault();
              void this.player.nextTrack();
            }
            break;
          default:
            if (/^[0-9]$/.test(key) && Number.isFinite(this.player.duration) && this.player.duration > 0) {
              e.preventDefault();
              const ratio = Number(key) / 10;
              this.player.seek(this.player.duration * ratio);
            }
            break;
        }
      },
      { signal },
    );
  }

  unbind(): void {
    this.abortController?.abort();
    this.abortController = null;
  }
}
