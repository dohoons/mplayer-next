import type { ChapterItem } from '../types';
import { parseVttChapters } from './vtt';

export class ChaptersManager {
  private chapters: ChapterItem[] = [];
  private currentIndex = -1;

  getChapters(): ChapterItem[] {
    return this.chapters.slice();
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  getCurrentChapter(): ChapterItem | null {
    return this.currentIndex >= 0 ? (this.chapters[this.currentIndex] ?? null) : null;
  }

  async load(input: ChapterItem[] | string | undefined): Promise<ChapterItem[]> {
    this.currentIndex = -1;
    if (!input) {
      this.chapters = [];
      return [];
    }

    if (Array.isArray(input)) {
      this.chapters = input
        .map((c) => ({ ...c }))
        .sort((a, b) => a.start - b.start);
      return this.getChapters();
    }

    // String can be either raw WEBVTT text or a URL
    if (input.trim().startsWith('WEBVTT')) {
      this.chapters = parseVttChapters(input);
      return this.getChapters();
    }

    if (typeof fetch === 'function') {
      try {
        const res = await fetch(input);
        if (res.ok) {
          const text = await res.text();
          this.chapters = parseVttChapters(text);
          return this.getChapters();
        }
      } catch {
        // Ignore network errors cleanly
      }
    }
    this.chapters = [];
    return [];
  }

  getChapterAt(time: number): { chapter: ChapterItem | null; index: number } {
    if (this.chapters.length === 0 || !Number.isFinite(time)) {
      return { chapter: null, index: -1 };
    }

    for (let i = this.chapters.length - 1; i >= 0; i--) {
      const ch = this.chapters[i]!;
      const end = ch.end ?? this.chapters[i + 1]?.start ?? Number.POSITIVE_INFINITY;
      if (time >= ch.start && time < end) {
        return { chapter: ch, index: i };
      }
    }

    // Handle exact match at the very end of the last chapter
    const lastIdx = this.chapters.length - 1;
    const last = this.chapters[lastIdx]!;
    if (time >= last.start) {
      return { chapter: last, index: lastIdx };
    }

    return { chapter: null, index: -1 };
  }

  updateTime(time: number): { changed: boolean; chapter: ChapterItem | null; index: number } {
    const found = this.getChapterAt(time);
    const changed = found.index !== this.currentIndex;
    this.currentIndex = found.index;
    return { changed, ...found };
  }
}
