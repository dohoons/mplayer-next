import type { SubtitleTrack } from '../types';
import { parseVtt, type VttCue } from './vtt';

export class SubtitleManager {
  private tracks: SubtitleTrack[] = [];
  private activeIndex = -1;
  private lastActiveIndex = 0;
  private cueCache = new Map<number, VttCue[]>();
  private trackElements: HTMLTrackElement[] = [];
  private abortController: AbortController | null = null;

  getTracks(): SubtitleTrack[] {
    return this.tracks.slice();
  }

  getActiveIndex(): number {
    return this.activeIndex;
  }

  getActiveTrack(): SubtitleTrack | null {
    return this.activeIndex >= 0 ? (this.tracks[this.activeIndex] ?? null) : null;
  }

  mount(media: HTMLMediaElement, tracks: SubtitleTrack[] = []): void {
    this.clear(media);
    this.tracks = tracks.map((t) => ({ ...t }));
    this.cueCache.clear();

    // Also inspect pre-existing <track> elements if none passed via options
    if (this.tracks.length === 0) {
      const existing = Array.from(media.querySelectorAll('track'));
      for (const el of existing) {
        if (el.kind === 'subtitles' || el.kind === 'captions' || !el.kind) {
          this.tracks.push({
            src: el.src,
            srclang: el.srclang || 'en',
            label: el.label || el.srclang || 'Subtitles',
            kind: el.kind === 'captions' ? 'captions' : 'subtitles',
            default: el.default,
          });
        }
      }
    } else {
      for (const track of this.tracks) {
        const el = document.createElement('track');
        el.kind = track.kind ?? 'subtitles';
        el.src = track.src;
        el.srclang = track.srclang;
        el.label = track.label;
        // Keep native track non-default so browser never double-renders captions behind custom overlay
        el.default = false;
        el.setAttribute('data-mp-managed', 'true');
        media.appendChild(el);
        this.trackElements.push(el);
      }
    }

    // Disable native rendering so custom styled subtitle overlay renders cleanly
    this.syncNativeTracksHidden(media);
    this.abortController?.abort();
    this.abortController = new AbortController();
    media.textTracks?.addEventListener?.(
      'addtrack',
      () => {
        this.syncNativeTracksHidden(media);
      },
      { signal: this.abortController.signal },
    );

    const defaultIdx = this.tracks.findIndex((t) => t.default);
    if (defaultIdx >= 0) {
      void this.setActive(media, defaultIdx);
    }
  }

  async setActive(media: HTMLMediaElement, index: number): Promise<SubtitleTrack | null> {
    if (index < 0 || index >= this.tracks.length) {
      this.activeIndex = -1;
      this.syncNativeTracksHidden(media);
      return null;
    }

    this.activeIndex = index;
    this.lastActiveIndex = index;
    this.syncNativeTracksHidden(media);

    const track = this.tracks[index]!;
    if (!this.cueCache.has(index)) {
      await this.loadCues(index, track.src);
    }
    return track;
  }

  async toggle(media: HTMLMediaElement): Promise<{ track: SubtitleTrack | null; index: number }> {
    if (this.tracks.length === 0) {
      return { track: null, index: -1 };
    }
    if (this.activeIndex >= 0) {
      await this.setActive(media, -1);
      return { track: null, index: -1 };
    }
    const target = this.lastActiveIndex < this.tracks.length ? this.lastActiveIndex : 0;
    const track = await this.setActive(media, target);
    return { track, index: this.activeIndex };
  }

  getActiveCueText(time: number): string {
    if (this.activeIndex < 0) return '';
    const cues = this.cueCache.get(this.activeIndex);
    if (!cues || cues.length === 0) return '';
    const active: string[] = [];
    for (const cue of cues) {
      if (time >= cue.start && time <= cue.end) {
        active.push(cue.text);
      }
    }
    return active.join('\n');
  }

  clear(media: HTMLMediaElement): void {
    this.abortController?.abort();
    this.abortController = null;
    for (const el of this.trackElements) {
      el.remove();
    }
    this.trackElements = [];
    this.tracks = [];
    this.activeIndex = -1;
    this.cueCache.clear();
    this.syncNativeTracksHidden(media);
  }

  private syncNativeTracksHidden(media: HTMLMediaElement): void {
    const list = media.textTracks;
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const tt = list[i];
      if (tt) tt.mode = 'disabled';
    }
  }

  private async loadCues(index: number, src: string): Promise<void> {
    if (src.trim().startsWith('WEBVTT')) {
      this.cueCache.set(index, parseVtt(src));
      return;
    }
    if (typeof fetch !== 'function') return;
    try {
      const res = await fetch(src);
      if (res.ok) {
        const text = await res.text();
        this.cueCache.set(index, parseVtt(text));
      }
    } catch {
      this.cueCache.set(index, []);
    }
  }
}
