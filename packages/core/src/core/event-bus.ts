import type { MPlayerEventHandler, MPlayerEventMap, MPlayerEventName } from '../types';

export class EventBus {
  private listeners = new Map<MPlayerEventName, Set<MPlayerEventHandler<any>>>();

  on<K extends MPlayerEventName>(event: K, handler: MPlayerEventHandler<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(handler);
    return () => {
      this.off(event, handler);
    };
  }

  once<K extends MPlayerEventName>(event: K, handler: MPlayerEventHandler<K>): () => void {
    const wrapper: MPlayerEventHandler<K> = (payload) => {
      this.off(event, wrapper);
      handler(payload);
    };
    return this.on(event, wrapper);
  }

  off<K extends MPlayerEventName>(event: K, handler?: MPlayerEventHandler<K>): void {
    if (!handler) {
      this.listeners.delete(event);
      return;
    }
    const set = this.listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) {
      this.listeners.delete(event);
    }
  }

  emit<K extends MPlayerEventName>(event: K, payload: MPlayerEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set || set.size === 0) return;
    // Snapshot to allow safe off() inside handlers
    for (const handler of Array.from(set)) {
      handler(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
