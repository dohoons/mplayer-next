import type {
  MPlayer as CoreMPlayer,
  MediaType,
  MPlayerEventMap,
  MPlayerOptions,
} from '@dohoons/mplayer';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type CSSProperties,
} from 'react';
import {
  MPlayerAudio,
  MPlayerChapterLabel,
  MPlayerControls,
  MPlayerFullscreenButton,
  MPlayerMuteButton,
  MPlayerNextButton,
  MPlayerPiPButton,
  MPlayerPlayButton,
  MPlayerPoster,
  MPlayerPrevButton,
  MPlayerRoot,
  MPlayerSeekSlider,
  MPlayerSpeedButton,
  MPlayerSubtitles,
  MPlayerSubtitlesButton,
  MPlayerTime,
  MPlayerVideo,
  MPlayerVolumeSlider,
} from './primitives';
import { useMPlayer } from './useMPlayer';

export interface MPlayerProps extends Omit<MPlayerOptions, 'events' | 'container'> {
  type?: MediaType;
  className?: string;
  style?: CSSProperties;
  onReady?: (payload: MPlayerEventMap['ready']) => void;
  onPlay?: (e: Event) => void;
  onPause?: (e: Event) => void;
  onEnded?: (e: Event) => void;
  onTimeUpdate?: (e: Event) => void;
  onVolumeChange?: (e: Event) => void;
  onRateChange?: (e: Event) => void;
  onError?: (e: Event) => void;
  onFullscreenChange?: (payload: MPlayerEventMap['fullscreenchange']) => void;
  onPiPChange?: (payload: MPlayerEventMap['pipchange']) => void;
  onChapterChange?: (payload: MPlayerEventMap['chapterchange']) => void;
  onChaptersLoaded?: (payload: MPlayerEventMap['chaptersloaded']) => void;
  onTrackChange?: (payload: MPlayerEventMap['trackchange']) => void;
  onPlaylistChange?: (payload: MPlayerEventMap['playlistchange']) => void;
  onSubtitleChange?: (payload: MPlayerEventMap['subtitlechange']) => void;
  onQualityChange?: (payload: MPlayerEventMap['qualitychange']) => void;
  onQualitiesChange?: (payload: MPlayerEventMap['qualitieschange']) => void;
  onThemeChange?: (payload: MPlayerEventMap['themechange']) => void;
  onResize?: (payload: MPlayerEventMap['resize']) => void;
}

export interface MPlayerHandle {
  readonly player: CoreMPlayer | null;
  play: () => Promise<void>;
  pause: () => void;
  togglePlay: () => Promise<void>;
  seek: (seconds: number) => void;
  nextTrack: () => Promise<void>;
  prevTrack: () => Promise<void>;
  playTrack: (index: number) => Promise<void>;
}

const MPlayerBase = forwardRef<MPlayerHandle, MPlayerProps>(function MPlayer(props, ref) {
  const {
    type = 'video',
    className,
    style,
    onReady,
    onPlay,
    onPause,
    onEnded,
    onTimeUpdate,
    onVolumeChange,
    onRateChange,
    onError,
    onFullscreenChange,
    onPiPChange,
    onChapterChange,
    onChaptersLoaded,
    onTrackChange,
    onPlaylistChange,
    onSubtitleChange,
    onQualityChange,
    onQualitiesChange,
    onThemeChange,
    onResize,
    ...options
  } = props;

  const events = useMemo(
    () => ({
      ready: onReady,
      play: onPlay,
      pause: onPause,
      ended: onEnded,
      timeupdate: onTimeUpdate,
      volumechange: onVolumeChange,
      ratechange: onRateChange,
      error: onError,
      fullscreenchange: onFullscreenChange,
      pipchange: onPiPChange,
      chapterchange: onChapterChange,
      chaptersloaded: onChaptersLoaded,
      trackchange: onTrackChange,
      playlistchange: onPlaylistChange,
      subtitlechange: onSubtitleChange,
      qualitychange: onQualityChange,
      qualitieschange: onQualitiesChange,
      themechange: onThemeChange,
      resize: onResize,
    }),
    [
      onReady,
      onPlay,
      onPause,
      onEnded,
      onTimeUpdate,
      onVolumeChange,
      onRateChange,
      onError,
      onFullscreenChange,
      onPiPChange,
      onChapterChange,
      onChaptersLoaded,
      onTrackChange,
      onPlaylistChange,
      onSubtitleChange,
      onQualityChange,
      onQualitiesChange,
      onThemeChange,
      onResize,
    ],
  );

  const { mediaRef, player } = useMPlayer<HTMLMediaElement>({
    ...options,
    events,
  });

  const lastSrcRef = useRef(options.src);
  useEffect(() => {
    if (!player || player.isDestroyed) return;
    if (options.src && options.src !== lastSrcRef.current) {
      lastSrcRef.current = options.src;
      void player.setSource(options.src);
    }
  }, [player, options.src]);

  useImperativeHandle(
    ref,
    () => ({
      get player() {
        return player;
      },
      play: async () => {
        await player?.play();
      },
      pause: () => {
        player?.pause();
      },
      togglePlay: async () => {
        await player?.togglePlay();
      },
      seek: (seconds: number) => {
        player?.seek(seconds);
      },
      nextTrack: async () => {
        await player?.nextTrack();
      },
      prevTrack: async () => {
        await player?.prevTrack();
      },
      playTrack: async (index: number) => {
        await player?.playTrack(index);
      },
    }),
    [player],
  );

  return (
    <div className={className} style={style}>
      {type === 'audio' ? (
        <audio ref={mediaRef as React.RefObject<HTMLAudioElement | null>} />
      ) : (
        <video ref={mediaRef as React.RefObject<HTMLVideoElement | null>} />
      )}
    </div>
  );
});

export const MPlayer = Object.assign(MPlayerBase, {
  Root: MPlayerRoot,
  Video: MPlayerVideo,
  Audio: MPlayerAudio,
  Poster: MPlayerPoster,
  Subtitles: MPlayerSubtitles,
  Controls: MPlayerControls,
  PlayButton: MPlayerPlayButton,
  PrevButton: MPlayerPrevButton,
  NextButton: MPlayerNextButton,
  MuteButton: MPlayerMuteButton,
  FullscreenButton: MPlayerFullscreenButton,
  PiPButton: MPlayerPiPButton,
  SpeedButton: MPlayerSpeedButton,
  SubtitlesButton: MPlayerSubtitlesButton,
  SeekSlider: MPlayerSeekSlider,
  VolumeSlider: MPlayerVolumeSlider,
  Time: MPlayerTime,
  ChapterLabel: MPlayerChapterLabel,
});
