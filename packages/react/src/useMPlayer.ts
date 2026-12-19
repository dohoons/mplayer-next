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

const ALL_EVENTS: MPlayerEventName[] = [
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
  'themechange',
  'resize',
  'contextmenu',
];

export function useMPlayer<T extends HTMLMediaElement = HTMLVideoElement>(
  options: MPlayerOptions = {},
): UseMPlayerResult<T> {
  const mediaRef = useRef<T | null>(null);
  const [player, setPlayer] = useState<CoreMPlayer | null>(null);
  const [isReady, setIsReady] = useState(false);

  const eventsRef = useRef(options.events);
  eventsRef.current = options.events;

  const initialOptionsRef = useRef(options);

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;

    const { events: _ignored, ...rest } = initialOptionsRef.current;
    const instance = new CoreMPlayer(el, rest);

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

    for (const evt of ALL_EVENTS) {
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

  // Reactive theme hot-swap (skip initial mount value)
  const mountedThemeRef = useRef<typeof options.theme>(options.theme);
  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.theme !== undefined && options.theme !== mountedThemeRef.current) {
      mountedThemeRef.current = options.theme;
      player.setTheme(options.theme);
    }
  }, [player, options.theme]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.tokens) {
      player.setTokens(options.tokens);
    }
  }, [player, options.tokens]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.classNames) {
      player.setClassNames(options.classNames);
    }
  }, [player, options.classNames]);

  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.slotProps) {
      player.setSlotProps(options.slotProps);
    }
  }, [player, options.slotProps]);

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
