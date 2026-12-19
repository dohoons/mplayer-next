import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MPlayer,
  createDashAdapter,
  createHlsAdapter,
  defineTheme,
  type HlsLikeConstructor,
} from '../src';

function createVideo(attrs: Record<string, string> = {}): HTMLVideoElement {
  const host = document.createElement('div');
  const video = document.createElement('video');
  video.controls = true;
  for (const [k, v] of Object.entries(attrs)) {
    video.setAttribute(k, v);
  }
  let isPaused = true;
  Object.defineProperty(video, 'paused', { get: () => isPaused, configurable: true });
  Object.defineProperty(video, 'duration', { value: 120, writable: true, configurable: true });
  video.play = vi.fn(() => {
    isPaused = false;
    video.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });
  video.pause = vi.fn(() => {
    isPaused = true;
    video.dispatchEvent(new Event('pause'));
  });
  video.load = vi.fn();
  host.appendChild(video);
  document.body.appendChild(host);
  return video;
}

describe('MPlayer core', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('wraps video element, syncs data-* states, and restores DOM cleanly on destroy()', () => {
    const video = createVideo({ id: 'hero-vid' });
    const host = video.parentElement!;

    const onPlay = vi.fn();
    const player = new MPlayer('#hero-vid', {
      theme: 'basic',
      volume: 0.6,
      events: { play: onPlay },
    });

    expect(player.isVideo).toBe(true);
    expect(video.controls).toBe(false);
    expect(player.container?.getAttribute('data-theme')).toBe('basic');
    expect(player.container?.getAttribute('data-media-type')).toBe('video');
    expect(player.container?.hasAttribute('data-paused')).toBe(true);
    expect(player.container?.hasAttribute('data-playing')).toBe(false);
    expect(player.volume).toBeCloseTo(0.6);

    void player.play();
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(player.container?.hasAttribute('data-playing')).toBe(true);
    expect(player.container?.hasAttribute('data-has-played')).toBe(true);
    expect(player.container?.hasAttribute('data-paused')).toBe(false);

    player.destroy();

    expect(player.isDestroyed).toBe(true);
    expect(player.container).toBeNull();
    expect(video.parentElement).toBe(host);
    expect(video.controls).toBe(true);

    // Ensure no leaked listeners remain after destroy()
    video.dispatchEvent(new Event('play'));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it('supports defineTheme() for style-only themes, 3rd-party custom layouts, and theme="none"', () => {
    const styleOnlyTheme = defineTheme({
      name: 'brand-ocean',
      extends: 'basic',
      tokens: { accent: '#0284c7', radius: '20px' },
      classNames: { controls: 'tw-controls bg-slate-900/80' },
      slotProps: {
        playButton: {
          className: 'sx-play',
          style: { borderRadius: '999px' },
        },
      },
    });

    const customLayoutTheme = defineTheme({
      name: 'custom-layout',
      render({ mediaType }) {
        const el = document.createElement('div');
        el.className = `mp-root mp-custom mp-is-${mediaType}`;
        el.innerHTML = `<div data-mp-media></div><button data-mp-play>Play</button>`;
        return el;
      },
    });

    const video = createVideo();
    const themeSpy = vi.fn();
    const player = new MPlayer(video, {
      theme: styleOnlyTheme,
      events: { themechange: themeSpy },
    });

    expect(player.container?.getAttribute('data-theme')).toBe('brand-ocean');
    expect(player.container?.style.getPropertyValue('--mp-accent')).toBe('#0284c7');
    expect(player.container?.style.getPropertyValue('--mp-radius')).toBe('20px');
    expect(player.container?.querySelector('[data-mp-controls]')?.classList.contains('tw-controls')).toBe(true);
    const playBtn = player.container?.querySelector<HTMLElement>('[data-mp-play]');
    expect(playBtn?.classList.contains('sx-play')).toBe(true);
    expect(playBtn?.style.borderRadius).toBe('999px');

    // Switch to theme="none" with user slotProps (e.g. StyleX output)
    player.setTheme('none');
    expect(player.container?.getAttribute('data-theme')).toBe('none');
    expect(player.container?.classList.contains('mp-headless')).toBe(true);

    player.setSlotProps({
      controls: { className: 'stylex-bar', style: { paddingInline: '16px' } },
    });
    const controlsEl = player.container?.querySelector<HTMLElement>('[data-mp-controls]');
    expect(controlsEl?.classList.contains('stylex-bar')).toBe(true);
    expect(controlsEl?.style.getPropertyValue('padding-inline')).toBe('16px');

    // Replacing slotProps cleans up previous custom class & style
    player.setSlotProps({
      controls: { className: 'emotion-bar' },
    });
    expect(controlsEl?.classList.contains('stylex-bar')).toBe(false);
    expect(controlsEl?.classList.contains('emotion-bar')).toBe(true);
    expect(controlsEl?.style.getPropertyValue('padding-inline')).toBe('');

    // Switch to custom layout theme
    player.setTheme(customLayoutTheme);
    expect(player.container?.classList.contains('mp-custom')).toBe(true);
    expect(player.container?.contains(video)).toBe(true);
    expect(themeSpy).toHaveBeenCalledTimes(2);

    player.destroy();
  });

  it('handles keyboard shortcuts on focused container', () => {
    const video = createVideo();
    const player = new MPlayer(video);

    player.container!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(video.play).toHaveBeenCalledTimes(1);

    player.container!.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true }));
    expect(player.muted).toBe(true);
    expect(player.container?.hasAttribute('data-muted')).toBe(true);

    player.container!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(player.currentTime).toBe(5);

    player.container!.dispatchEvent(new KeyboardEvent('keydown', { key: '5', bubbles: true }));
    expect(player.currentTime).toBe(60);

    player.destroy();
  });

  it('opens and closes custom context menu via right-click and Escape', () => {
    const video = createVideo();
    const player = new MPlayer(video);

    player.container!.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 50 }),
    );
    expect(document.querySelector('.mp-context-menu')).not.toBeNull();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.querySelector('.mp-context-menu')).toBeNull();

    player.destroy();
  });

  it('supports chapters tracking and seeking', async () => {
    const video = createVideo();
    const chapterSpy = vi.fn();

    const player = new MPlayer(video, {
      chapters: [
        { start: 0, end: 30, title: 'Opening' },
        { start: 30, end: 80, title: 'Act II' },
        { start: 80, end: 120, title: 'Finale' },
      ],
      events: { chapterchange: chapterSpy },
    });

    await Promise.resolve();

    expect(player.getChapters()).toHaveLength(3);
    player.seekToChapter(1);
    expect(player.currentTime).toBe(30);
    video.dispatchEvent(new Event('timeupdate'));
    expect(player.getCurrentChapter()?.title).toBe('Act II');
    expect(chapterSpy).toHaveBeenCalledWith({
      chapter: { start: 30, end: 80, title: 'Act II' },
      index: 1,
    });

    player.destroy();
  });

  it('supports playlist navigation, repeat modes, and track updates', async () => {
    const video = createVideo();
    const trackSpy = vi.fn();

    const player = new MPlayer(video, {
      playlist: [
        { src: 'https://example.com/1.mp4', title: 'Track 1' },
        { src: 'https://example.com/2.mp4', title: 'Track 2' },
      ],
      repeat: 'all',
      events: { trackchange: trackSpy },
    });

    await new Promise((r) => setTimeout(r, 0));
    expect(player.getCurrentTrackIndex()).toBe(0);

    await player.nextTrack();
    expect(player.getCurrentTrackIndex()).toBe(1);

    await player.nextTrack();
    expect(player.getCurrentTrackIndex()).toBe(0);

    player.destroy();
  });

  it('integrates HLS and DASH streaming adapters with quality level switching', async () => {
    const listeners = new Map<string, (...args: any[]) => void>();
    const mockHlsInstance = {
      loadSource: vi.fn(),
      attachMedia: vi.fn(),
      destroy: vi.fn(),
      on: vi.fn((evt: string, fn: (...args: any[]) => void) => listeners.set(evt, fn)),
      levels: [
        { height: 480, bitrate: 800000 },
        { height: 1080, bitrate: 4500000 },
      ],
      currentLevel: -1,
    };

    const MockHls = vi.fn(() => mockHlsInstance) as unknown as HlsLikeConstructor;
    MockHls.isSupported = () => true;
    MockHls.Events = {
      MANIFEST_PARSED: 'hlsManifestParsed',
      LEVEL_SWITCHED: 'hlsLevelSwitched',
    };

    const mockDashPlayer = {
      initialize: vi.fn(),
      reset: vi.fn(),
      on: vi.fn(),
      getBitrateInfoListFor: vi.fn(() => []),
      setQualityFor: vi.fn(),
      updateSettings: vi.fn(),
    };
    const mockDashJs = {
      MediaPlayer: () => ({ create: () => mockDashPlayer }),
    };

    const video = createVideo();
    const player = new MPlayer(video, {
      adapters: [
        createHlsAdapter({ Hls: MockHls, preferHlsJs: true }),
        createDashAdapter({ dashjs: mockDashJs }),
      ],
    });

    await player.setSource('https://example.com/live/master.m3u8');
    expect(mockHlsInstance.loadSource).toHaveBeenCalledWith('https://example.com/live/master.m3u8');
    expect(mockHlsInstance.attachMedia).toHaveBeenCalledWith(video);

    listeners.get('hlsManifestParsed')?.();
    expect(player.getQualities()).toHaveLength(3);
    expect(player.getQualities()[2]?.label).toBe('1080p');

    player.setQuality(1);
    expect(mockHlsInstance.currentLevel).toBe(1);
    expect(player.getCurrentQuality()).toBe(1);

    await player.setSource('https://example.com/vod/stream.mpd');
    expect(mockHlsInstance.destroy).toHaveBeenCalledTimes(1);
    expect(mockDashPlayer.initialize).toHaveBeenCalledWith(
      video,
      'https://example.com/vod/stream.mpd',
      false,
    );

    player.destroy();
    expect(mockDashPlayer.reset).toHaveBeenCalledTimes(1);
  });
});
