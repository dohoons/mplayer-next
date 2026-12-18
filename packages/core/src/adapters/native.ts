import type { IMPlayer, SourceAdapter } from '../types';

export class NativeAdapter implements SourceAdapter {
  readonly name = 'native';
  private media: HTMLMediaElement | null = null;

  canPlay(_src: string): boolean {
    return true;
  }

  attach(media: HTMLMediaElement, src: string, _player: IMPlayer): void {
    this.media = media;
    // Remove child <source> elements if switching src programmatically
    const existingSources = Array.from(media.querySelectorAll('source'));
    for (const s of existingSources) {
      s.remove();
    }
    media.src = src;
    media.load();
  }

  detach(): void {
    this.media = null;
  }
}
