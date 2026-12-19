import { isIOS } from '../util';

interface VendorDocument extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  mozFullScreenEnabled?: boolean;
  mozFullScreenElement?: Element | null;
  mozCancelFullScreen?: () => Promise<void> | void;
}

interface VendorElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
}

interface VendorVideoElement extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
}

const FS_CHANGE_EVENTS = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange'] as const;

export class FullscreenController {
  private pseudoFullscreen = false;
  private abortController: AbortController | null = null;

  constructor(
    private getContainer: () => HTMLElement | null,
    private mediaEl: HTMLMediaElement,
    private onChange: (isFullscreen: boolean) => void,
  ) {}

  get isSupported(): boolean {
    if (typeof document === 'undefined') return false;
    const doc = document as VendorDocument;
    return Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled || doc.mozFullScreenEnabled);
  }

  get isFullscreen(): boolean {
    const container = this.getContainer();
    if (!container) return false;
    if (this.pseudoFullscreen) return true;
    const doc = document as VendorDocument;
    const fsEl = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? doc.mozFullScreenElement ?? null;
    return fsEl === container;
  }

  bind(): void {
    this.unbind();
    this.abortController = new AbortController();
    const { signal } = this.abortController;

    const handler = () => {
      const active = this.isFullscreen;
      this.syncClass(active);
      this.onChange(active);
    };

    for (const evt of FS_CHANGE_EVENTS) {
      document.addEventListener(evt, handler, { signal });
    }

    // Escape key exits pseudo fullscreen
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.pseudoFullscreen) {
          void this.exit();
        }
      },
      { signal },
    );
  }

  unbind(): void {
    this.abortController?.abort();
    this.abortController = null;
  }

  async enter(): Promise<void> {
    const container = this.getContainer() as VendorElement | null;
    if (!container) return;

    if (this.isSupported) {
      const request =
        container.requestFullscreen ||
        container.webkitRequestFullscreen ||
        container.mozRequestFullScreen;
      if (request) {
        try {
          await request.call(container);
          return;
        } catch {
          // Fall through to iOS / pseudo fallback
        }
      }
    }

    // iOS Safari native video fullscreen fallback
    const video = this.mediaEl as VendorVideoElement;
    if (isIOS() && typeof video.webkitEnterFullscreen === 'function') {
      video.webkitEnterFullscreen();
      return;
    }

    // Pseudo CSS fullscreen fallback
    this.pseudoFullscreen = true;
    this.syncClass(true);
    this.onChange(true);
  }

  async exit(): Promise<void> {
    if (this.pseudoFullscreen) {
      this.pseudoFullscreen = false;
      this.syncClass(false);
      this.onChange(false);
      return;
    }

    const doc = document as VendorDocument;
    const exit = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen;
    if (exit && this.isFullscreen) {
      await exit.call(doc);
    }
  }

  async toggle(): Promise<void> {
    if (this.isFullscreen) {
      await this.exit();
    } else {
      await this.enter();
    }
  }

  private syncClass(active: boolean): void {
    const container = this.getContainer();
    if (!container) return;
    container.classList.toggle('mp-is-fullscreen', active);
    if (active) {
      container.setAttribute('data-fullscreen', '');
    } else {
      container.removeAttribute('data-fullscreen');
    }
  }
}
