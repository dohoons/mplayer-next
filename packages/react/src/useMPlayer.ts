import {
  MPlayer as CoreMPlayer,
  type MPlayerEventMap,
  type MPlayerEventName,
  type MPlayerOptions,
} from '@dohoons/mplayer';
import { useEffect, useRef, useState, type RefObject } from 'react';

export interface UseMPlayerResult<T extends HTMLMediaElement = HTMLVideoElement> {
  mediaRef: RefObject<T | null>;
  player: CoreMPlayer | null;
  isReady: boolean;
}

export function useMPlayer<T extends HTMLMediaElement = HTMLVideoElement>(
  options: MPlayerOptions = {},
): UseMPlayerResult<T> {
  const mediaRef = useRef<T | null>(null);
  const [player, setPlayer] = useState<CoreMPlayer | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Keep latest event handlers in a ref so updates never remount the player
  const eventsRef = useRef(options.events);
  eventsRef.current = options.events;

  const initialOptionsRef = useRef(options);

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;

    const { events: _ignored, ...rest } = initialOptionsRef.current;
    const instance = new CoreMPlayer(el, rest);

    // Bridge all events dynamically through eventsRef
    const unsubs: Array<() => void> = [];
    const bridgeEvent = <K extends MPlayerEventName>(name: K) => {
      unsubs.push(
        instance.on(name, (payload: MPlayerEventMap[K]) => {
          const handler = eventsRef.current?.[name];
          if (handler) {
            (handler as (p: MPlayerEventMap[K]) => void)(payload);
          }
        }),
      );
    };

    const allEvents: MPlayerEventName[] = [
      'abort',
      'canplay',
      'canplaythrough',
      'durationchange',
      'emptied',
      'ended',
      'error',
      'loadeddata',
      'loadedmetadata',
      'loadstart',
      'pause',
      'play',
      'playing',
      'progress',
      'ratechange',
      'seeked',
      'seeking',
      'stalled',
      'suspend',
      'timeupdate',
      'volumechange',
      'waiting',
      'ready',
      'destroy',
      'fullscreenchange',
      'pipchange',
      'chapterchange',
      'chaptersloaded',
      'trackchange',
      'playlistchange',
      'repeatmodechange',
      'shufflechange',
      'subtitlechange',
      'qualitieschange',
      'qualitychange',
      'skinchange',
      'resize',
      'contextmenu',
    ];
    for (const evt of allEvents) {
      bridgeEvent(evt);
    }

    setPlayer(instance);
    setIsReady(true);
    eventsRef.current?.ready?.({ player: instance });

    return () => {
      for (const unsub of unsubs) unsub();
      instance.destroy();
      setPlayer(null);
      setIsReady(false);
    };
  }, []);

  // Reactive prop syncing without destroying the media element (skip initial mount value)
  const mountedSkinRef = useRef<typeof options.skin>(options.skin);
  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.skin && options.skin !== mountedSkinRef.current) {
      mountedSkinRef.current = options.skin;
      player.setSkin(options.skin);
    }
  }, [player, options.skin]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.theme) {
      player.setTheme(options.theme);
    }
  }, [player, options.theme]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (typeof options.volume === 'number') {
      player.volume = options.volume;
    }
  }, [player, options.volume]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (typeof options.muted === 'boolean') {
      player.muted = options.muted;
    }
  }, [player, options.muted]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (typeof options.playbackRate === 'number') {
      player.playbackRate = options.playbackRate;
    }
  }, [player, options.playbackRate]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (typeof options.loop === 'boolean') {
      player.loop = options.loop;
    }
  }, [player, options.loop]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.repeat) {
      player.setRepeatMode(options.repeat);
    }
  }, [player, options.repeat]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (typeof options.shuffle === 'boolean') {
      player.setShuffle(options.shuffle);
    }
  }, [player, options.shuffle]);

  return { mediaRef, player, isReady };
}
