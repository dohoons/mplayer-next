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
        <MPlayer ref={ref} type="video" skin="basic" onReady={onReady} />
      </StrictMode>,
    );

    expect(container.querySelector('.mp-skin-basic')).not.toBeNull();
    expect(ref.current?.player).not.toBeNull();
    expect(onReady).toHaveBeenCalled();

    unmount();
    expect(ref.current).toBeNull();
  });

  it('reacts to skin and theme prop updates', () => {
    const onSkinChange = vi.fn();
    const { container, rerender } = render(
      <MPlayer type="audio" skin="basic" theme={{ accent: '#f59e0b' }} onSkinChange={onSkinChange} />,
    );

    expect(container.querySelector('.mp-skin-basic.mp-is-audio')).not.toBeNull();

    rerender(
      <MPlayer
        type="audio"
        skin="minimal"
        theme={{ accent: '#10b981' }}
        onSkinChange={onSkinChange}
      />,
    );

    const root = container.querySelector<HTMLElement>('.mp-skin-minimal.mp-is-audio');
    expect(root).not.toBeNull();
    expect(root?.style.getPropertyValue('--mp-accent')).toBe('#10b981');
  });
});
