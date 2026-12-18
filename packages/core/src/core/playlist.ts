import type { PlaylistItem, RepeatMode } from '../types';

export class PlaylistManager {
  private items: PlaylistItem[] = [];
  private currentIndex = -1;
  private repeatMode: RepeatMode = 'none';
  private shuffle = false;

  getItems(): PlaylistItem[] {
    return this.items.slice();
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  getCurrentItem(): PlaylistItem | null {
    return this.currentIndex >= 0 ? (this.items[this.currentIndex] ?? null) : null;
  }

  getRepeatMode(): RepeatMode {
    return this.repeatMode;
  }

  setRepeatMode(mode: RepeatMode): void {
    this.repeatMode = mode;
  }

  isShuffle(): boolean {
    return this.shuffle;
  }

  setShuffle(enabled: boolean): void {
    this.shuffle = enabled;
  }

  setItems(items: PlaylistItem[], initialIndex = 0): PlaylistItem | null {
    this.items = items.map((item) => ({ ...item }));
    if (this.items.length === 0) {
      this.currentIndex = -1;
      return null;
    }
    this.currentIndex = Math.max(0, Math.min(initialIndex, this.items.length - 1));
    return this.items[this.currentIndex] ?? null;
  }

  add(item: PlaylistItem): number {
    this.items.push({ ...item });
    if (this.currentIndex === -1) {
      this.currentIndex = 0;
    }
    return this.items.length - 1;
  }

  remove(index: number): boolean {
    if (index < 0 || index >= this.items.length) return false;
    this.items.splice(index, 1);
    if (this.items.length === 0) {
      this.currentIndex = -1;
    } else if (index < this.currentIndex) {
      this.currentIndex -= 1;
    } else if (this.currentIndex >= this.items.length) {
      this.currentIndex = this.items.length - 1;
    }
    return true;
  }

  select(index: number): PlaylistItem | null {
    if (index < 0 || index >= this.items.length) return null;
    this.currentIndex = index;
    return this.items[index] ?? null;
  }

  getNextIndex(fromEnded = false): number {
    const len = this.items.length;
    if (len === 0) return -1;

    if (fromEnded && this.repeatMode === 'one') {
      return this.currentIndex >= 0 ? this.currentIndex : 0;
    }

    if (this.shuffle && len > 1) {
      let next = this.currentIndex;
      while (next === this.currentIndex) {
        next = Math.floor(Math.random() * len);
      }
      return next;
    }

    const next = this.currentIndex + 1;
    if (next < len) return next;
    if (this.repeatMode === 'all') return 0;
    return -1;
  }

  getPrevIndex(): number {
    const len = this.items.length;
    if (len === 0) return -1;
    const prev = this.currentIndex - 1;
    if (prev >= 0) return prev;
    if (this.repeatMode === 'all') return len - 1;
    return 0;
  }
}
