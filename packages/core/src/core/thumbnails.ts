import type { ThumbnailCue, ThumbnailResolver } from '../types';
import { parseVttThumbnails } from './vtt';

export class ThumbnailManager {
  private cues: ThumbnailCue[] = [];
  private resolver: ThumbnailResolver | null = null;

  async load(input: string | ThumbnailResolver | undefined): Promise<void> {
    this.cues = [];
    this.resolver = null;

    if (!input) return;

    if (typeof input === 'function') {
      this.resolver = input;
      return;
    }

    if (input.trim().startsWith('WEBVTT')) {
      this.cues = parseVttThumbnails(input);
      return;
    }

    if (typeof fetch === 'function') {
      try {
        const res = await fetch(input);
        if (res.ok) {
          const text = await res.text();
          const baseUrl = typeof window !== 'undefined' ? new URL(input, window.location.href).href : input;
          this.cues = parseVttThumbnails(text, baseUrl);
        }
      } catch {
        // Silently ignore failed thumbnail VTT fetch
      }
    }
  }

  hasThumbnails(): boolean {
    return this.resolver !== null || this.cues.length > 0;
  }

  getThumbnailAt(time: number): ThumbnailCue | null {
    if (!Number.isFinite(time) || time < 0) return null;
    if (this.resolver) {
      return this.resolver(time);
    }
    for (let i = 0; i < this.cues.length; i++) {
      const cue = this.cues[i]!;
      if (time >= cue.start && time <= cue.end) {
        return cue;
      }
    }
    return null;
  }
}
