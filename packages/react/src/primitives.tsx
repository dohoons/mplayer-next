import {
  MPlayer as CoreMPlayer,
  type MPlayerOptions,
} from '@dohoons/mplayer';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type MediaHTMLAttributes,
  type ReactNode,
} from 'react';

export interface MPlayerContextValue {
  player: CoreMPlayer | null;
  playing: boolean;
  muted: boolean;
  fullscreen: boolean;
  registerMediaEl: (el: HTMLMediaElement | null) => void;
}

const MPlayerContext = createContext<MPlayerContextValue | null>(null);

export function useMPlayerContext(): MPlayerContextValue {
  const ctx = useContext(MPlayerContext);
  if (!ctx) {
    throw new Error('[MPlayer] Primitive components must be used inside <MPlayer.Root>.');
  }
  return ctx;
}

export interface MPlayerRootProps
  extends Omit<
      HTMLAttributes<HTMLDivElement>,
      | 'children'
      | 'contextMenu'
      | 'onPlay'
      | 'onPause'
      | 'onEnded'
      | 'onTimeUpdate'
      | 'onVolumeChange'
      | 'onRateChange'
      | 'onError'
    >,
    Omit<MPlayerOptions, 'container' | 'theme'> {
  children?: ReactNode;
}

export const MPlayerRoot = forwardRef<HTMLDivElement, MPlayerRootProps>(function MPlayerRoot(
  {
    children,
    src,
    poster,
    autoplay,
    loop,
    muted: mutedOpt,
    volume,
    playbackRate,
    playbackRates,
    preload,
    playsInline,
    contextMenu,
    keyboard,
    subtitles,
    chapters,
    thumbnails,
    playlist,
    initialTrackIndex,
    repeat,
    shuffle,
    mediaSession,
    adapters,
    controlsHideDelay,
    tokens,
    classNames,
    slotProps,
    flexible,
    aspectRatio,
    width,
    height,
    currentTime,
    events,
    ...divProps
  },
  forwardedRef,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mediaEl, setMediaEl] = useState<HTMLMediaElement | null>(null);
  const [player, setPlayer] = useState<CoreMPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(Boolean(mutedOpt));
  const [fullscreen, setFullscreen] = useState(false);

  const optionsRef = useRef<MPlayerOptions>({
    src,
    poster,
    autoplay,
    loop,
    muted: mutedOpt,
    volume,
    playbackRate,
    playbackRates,
    preload,
    playsInline,
    contextMenu,
    keyboard,
    subtitles,
    chapters,
    thumbnails,
    playlist,
    initialTrackIndex,
    repeat,
    shuffle,
    mediaSession,
    adapters,
    controlsHideDelay,
    tokens,
    classNames,
    slotProps,
    flexible,
    aspectRatio,
    width,
    height,
    currentTime,
    events,
  });

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !mediaEl) return;

    const instance = new CoreMPlayer(mediaEl, {
      ...optionsRef.current,
      container,
    });

    const unsubs = [
      instance.on('play', () => setPlaying(true)),
      instance.on('pause', () => setPlaying(false)),
      instance.on('ended', () => setPlaying(false)),
      instance.on('volumechange', () => setMuted(instance.muted || instance.volume === 0)),
      instance.on('fullscreenchange', ({ isFullscreen }) => setFullscreen(isFullscreen)),
    ];

    setPlayer(instance);
    setPlaying(!instance.paused);
    setMuted(instance.muted || instance.volume === 0);

    return () => {
      for (const u of unsubs) u();
      instance.destroy();
      setPlayer(null);
      setPlaying(false);
    };
  }, [mediaEl]);

  useEffect(() => {
    if (player && !player.isDestroyed && tokens) {
      player.setTokens(tokens);
    }
  }, [player, tokens]);

  const ctxValue = useMemo<MPlayerContextValue>(
    () => ({
      player,
      playing,
      muted,
      fullscreen,
      registerMediaEl: setMediaEl,
    }),
    [player, playing, muted, fullscreen],
  );

  return (
    <MPlayerContext.Provider value={ctxValue}>
      <div ref={setRef} data-mp-root="" tabIndex={0} role="region" {...divProps}>
        {children}
      </div>
    </MPlayerContext.Provider>
  );
});

export const MPlayerVideo = forwardRef<HTMLVideoElement, MediaHTMLAttributes<HTMLVideoElement>>(
  function MPlayerVideo(props, forwardedRef) {
    const { registerMediaEl } = useMPlayerContext();
    const setRef = useCallback(
      (node: HTMLVideoElement | null) => {
        registerMediaEl(node);
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [registerMediaEl, forwardedRef],
    );
    return (
      <div data-mp-media="" style={{ width: '100%', height: '100%' }}>
        <video ref={setRef} {...props} />
      </div>
    );
  },
);

export const MPlayerAudio = forwardRef<HTMLAudioElement, MediaHTMLAttributes<HTMLAudioElement>>(
  function MPlayerAudio(props, forwardedRef) {
    const { registerMediaEl } = useMPlayerContext();
    const setRef = useCallback(
      (node: HTMLAudioElement | null) => {
        registerMediaEl(node);
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [registerMediaEl, forwardedRef],
    );
    return (
      <div data-mp-media="" style={{ display: 'none' }}>
        <audio ref={setRef} {...props} />
      </div>
    );
  },
);

export const MPlayerPoster = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function MPlayerPoster(props, ref) {
    return <div ref={ref} data-mp-poster="" {...props} />;
  },
);

export const MPlayerSubtitles = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function MPlayerSubtitles(props, ref) {
    return <div ref={ref} data-mp-subtitles="" aria-live="polite" {...props} />;
  },
);

export const MPlayerControls = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function MPlayerControls(props, ref) {
    return <div ref={ref} data-mp-controls="" {...props} />;
  },
);

export interface PlayButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode | ((state: { playing: boolean }) => ReactNode);
}

export const MPlayerPlayButton = forwardRef<HTMLButtonElement, PlayButtonProps>(
  function MPlayerPlayButton({ children, ...rest }, ref) {
    const { playing } = useMPlayerContext();
    const hasCustom = children !== undefined;
    return (
      <button
        ref={ref}
        type="button"
        data-mp-play=""
        {...(hasCustom ? { 'data-mp-custom-content': '' } : {})}
        {...rest}
      >
        {typeof children === 'function' ? children({ playing }) : children}
      </button>
    );
  },
);

export interface MuteButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode | ((state: { muted: boolean }) => ReactNode);
}

export const MPlayerMuteButton = forwardRef<HTMLButtonElement, MuteButtonProps>(
  function MPlayerMuteButton({ children, ...rest }, ref) {
    const { muted } = useMPlayerContext();
    const hasCustom = children !== undefined;
    return (
      <button
        ref={ref}
        type="button"
        data-mp-mute=""
        {...(hasCustom ? { 'data-mp-custom-content': '' } : {})}
        {...rest}
      >
        {typeof children === 'function' ? children({ muted }) : children}
      </button>
    );
  },
);

export interface FullscreenButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode | ((state: { fullscreen: boolean }) => ReactNode);
}

export const MPlayerFullscreenButton = forwardRef<HTMLButtonElement, FullscreenButtonProps>(
  function MPlayerFullscreenButton({ children, ...rest }, ref) {
    const { fullscreen } = useMPlayerContext();
    const hasCustom = children !== undefined;
    return (
      <button
        ref={ref}
        type="button"
        data-mp-fullscreen=""
        {...(hasCustom ? { 'data-mp-custom-content': '' } : {})}
        {...rest}
      >
        {typeof children === 'function' ? children({ fullscreen }) : children}
      </button>
    );
  },
);

export const MPlayerPiPButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function MPlayerPiPButton({ children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-mp-pip=""
      {...(children !== undefined ? { 'data-mp-custom-content': '' } : {})}
      {...rest}
    >
      {children}
    </button>
  );
});

export const MPlayerPrevButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function MPlayerPrevButton({ children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-mp-prev=""
      {...(children !== undefined ? { 'data-mp-custom-content': '' } : {})}
      {...rest}
    >
      {children}
    </button>
  );
});

export const MPlayerNextButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function MPlayerNextButton({ children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-mp-next=""
      {...(children !== undefined ? { 'data-mp-custom-content': '' } : {})}
      {...rest}
    >
      {children}
    </button>
  );
});

export const MPlayerSpeedButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function MPlayerSpeedButton({ children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-mp-speed=""
      {...(children !== undefined ? { 'data-mp-custom-content': '' } : {})}
      {...rest}
    >
      {children ?? '1x'}
    </button>
  );
});

export const MPlayerSubtitlesButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function MPlayerSubtitlesButton({ children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      data-mp-cc=""
      {...(children !== undefined ? { 'data-mp-custom-content': '' } : {})}
      {...rest}
    >
      {children ?? 'CC'}
    </button>
  );
});

export interface SliderPrimitiveProps extends HTMLAttributes<HTMLDivElement> {
  railClassName?: string;
  fillClassName?: string;
  thumbClassName?: string;
  bufferedClassName?: string;
}

export const MPlayerSeekSlider = forwardRef<HTMLDivElement, SliderPrimitiveProps>(
  function MPlayerSeekSlider(
    { railClassName, fillClassName, thumbClassName, bufferedClassName, children, ...rest },
    ref,
  ) {
    return (
      <div ref={ref} data-mp-progress="" {...rest}>
        {children ?? (
          <div className={railClassName} data-mp-slider-rail="" style={{ position: 'relative', width: '100%', height: '4px' }}>
            <div className={bufferedClassName} data-mp-buffered="" style={{ position: 'absolute', inset: '0 auto 0 0', width: 0 }} />
            <div data-mp-slider-markers="" style={{ position: 'absolute', inset: 0 }} />
            <div className={fillClassName} data-mp-slider-fill="" style={{ position: 'absolute', inset: '0 auto 0 0', width: 0 }} />
            <div className={thumbClassName} data-mp-slider-thumb="" style={{ position: 'absolute', top: '50%', left: 0 }} />
          </div>
        )}
      </div>
    );
  },
);

export const MPlayerVolumeSlider = forwardRef<HTMLDivElement, SliderPrimitiveProps>(
  function MPlayerVolumeSlider(
    { railClassName, fillClassName, thumbClassName, children, ...rest },
    ref,
  ) {
    return (
      <div ref={ref} data-mp-volume="" {...rest}>
        {children ?? (
          <div className={railClassName} data-mp-slider-rail="" style={{ position: 'relative', width: '100%', height: '4px' }}>
            <div className={fillClassName} data-mp-slider-fill="" style={{ position: 'absolute', inset: '0 auto 0 0', width: 0 }} />
            <div className={thumbClassName} data-mp-slider-thumb="" style={{ position: 'absolute', top: '50%', left: 0 }} />
          </div>
        )}
      </div>
    );
  },
);

export const MPlayerTime = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function MPlayerTime({ children, ...rest }, ref) {
    return (
      <div ref={ref} data-mp-time="" {...rest}>
        {children ?? (
          <>
            <span data-mp-time-current="">00:00</span>
            <span> / </span>
            <span data-mp-time-duration="">00:00</span>
          </>
        )}
      </div>
    );
  },
);

export const MPlayerChapterLabel = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  function MPlayerChapterLabel(props, ref) {
    return <span ref={ref} data-mp-chapter-label="" {...props} />;
  },
);
