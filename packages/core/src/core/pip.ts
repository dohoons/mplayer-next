export class PiPController {
  private abortController: AbortController | null = null;

  constructor(
    private mediaEl: HTMLMediaElement,
    private onChange: (isPiP: boolean) => void,
  ) {}

  get isSupported(): boolean {
    if (typeof document === 'undefined') return false;
    return (
      this.mediaEl instanceof HTMLVideoElement &&
      Boolean(document.pictureInPictureEnabled) &&
      typeof this.mediaEl.requestPictureInPicture === 'function' &&
      !this.mediaEl.disablePictureInPicture
    );
  }

  get isPiP(): boolean {
    if (typeof document === 'undefined') return false;
    return document.pictureInPictureElement === this.mediaEl;
  }

  bind(): void {
    this.unbind();
    if (!(this.mediaEl instanceof HTMLVideoElement)) return;
    this.abortController = new AbortController();
    const { signal } = this.abortController;

    this.mediaEl.addEventListener('enterpictureinpicture', () => this.onChange(true), { signal });
    this.mediaEl.addEventListener('leavepictureinpicture', () => this.onChange(false), { signal });
  }

  unbind(): void {
    this.abortController?.abort();
    this.abortController = null;
  }

  async enter(): Promise<void> {
    if (!this.isSupported || this.isPiP) return;
    await (this.mediaEl as HTMLVideoElement).requestPictureInPicture();
  }

  async exit(): Promise<void> {
    if (!this.isPiP || typeof document.exitPictureInPicture !== 'function') return;
    await document.exitPictureInPicture();
  }

  async toggle(): Promise<void> {
    if (this.isPiP) {
      await this.exit();
    } else {
      await this.enter();
    }
  }
}
