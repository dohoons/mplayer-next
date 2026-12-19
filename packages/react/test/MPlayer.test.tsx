import { defineTheme } from '@dohoons/mplayer';
import { cleanup, render } from '@testing-library/react';
import { StrictMode, createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MPlayer, type MPlayerHandle } from '../src';

describe('@dohoons/mplayer-react', () => {
  afterEach(() => {
    cleanup();
  });

  it('mounts and unmounts cleanly under React StrictMode without DOM errors', () => {
    const onReady = vi.fn();
    const ref = createRef<MPlayerHandle>();

    const { container, unmount } = render(
      <StrictMode>
        <MPlayer ref={ref} type="video" theme="basic" onReady={onReady} />
      </StrictMode>,
    );

    expect(container.querySelector('.mp-theme-basic')).not.toBeNull();
    expect(ref.current?.player).not.toBeNull();
    expect(onReady).toHaveBeenCalled();

    unmount();
    expect(ref.current).toBeNull();
  });

  it('reacts to theme, tokens, classNames, and slotProps updates', () => {
    const customTheme = defineTheme({
      name: 'ocean',
      extends: 'minimal',
      tokens: { accent: '#0284c7' },
    });

    const onThemeChange = vi.fn();
    const { container, rerender } = render(
      <MPlayer
        type="audio"
        theme="basic"
        tokens={{ accent: '#f59e0b' }}
        classNames={{ controls: 'tw-bar' }}
        onThemeChange={onThemeChange}
      />,
    );

    expect(container.querySelector('.mp-theme-basic[data-media-type="audio"]')).not.toBeNull();
    expect(container.querySelector('[data-mp-controls]')?.classList.contains('tw-bar')).toBe(true);

    rerender(
      <MPlayer
        type="audio"
        theme={customTheme}
        tokens={{ accent: '#10b981' }}
        slotProps={{ controls: { className: 'stylex-bar', style: { gap: '12px' } } }}
        onThemeChange={onThemeChange}
      />,
    );

    const root = container.querySelector<HTMLElement>('[data-theme="ocean"]');
    expect(root).not.toBeNull();
    expect(root?.style.getPropertyValue('--mp-accent')).toBe('#10b981');
    const controls = container.querySelector<HTMLElement>('[data-mp-controls]');
    expect(controls?.classList.contains('stylex-bar')).toBe(true);
    expect(controls?.style.gap).toBe('12px');
  });

  it('renders Headless Composable Primitives (<MPlayer.Root>) cleanly under StrictMode', () => {
    const stylexMock = { className: 'x123', style: { borderRadius: '16px' } };

    const { container, unmount } = render(
      <StrictMode>
        <MPlayer.Root {...stylexMock} data-testid="prim-root">
          <MPlayer.Video />
          <MPlayer.Controls className="custom-controls">
            <MPlayer.PlayButton className="custom-play">
              {({ playing }) => <span>{playing ? 'STOP' : 'GO'}</span>}
            </MPlayer.PlayButton>
            <MPlayer.SeekSlider className="custom-seek" />
            <MPlayer.Time className="custom-time" />
            <MPlayer.FullscreenButton className="custom-fs">FS</MPlayer.FullscreenButton>
          </MPlayer.Controls>
        </MPlayer.Root>
      </StrictMode>,
    );

    const root = container.querySelector<HTMLElement>('[data-testid="prim-root"]');
    expect(root).not.toBeNull();
    expect(root?.classList.contains('x123')).toBe(true);
    expect(root?.style.borderRadius).toBe('16px');
    expect(root?.getAttribute('data-media-type')).toBe('video');
    expect(root?.hasAttribute('data-paused')).toBe(true);

    // Custom React button children preserved without being overwritten by core SVG icons
    const playBtn = container.querySelector<HTMLButtonElement>('.custom-play');
    expect(playBtn?.textContent).toBe('GO');
    expect(playBtn?.getAttribute('aria-label')).toBe('Play');

    // Slider ARIA wired automatically
    const seek = container.querySelector<HTMLElement>('.custom-seek');
    expect(seek?.getAttribute('role')).toBe('slider');

    unmount();
  });
});
