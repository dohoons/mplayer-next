import type { ThemeDefinition, ThemeRenderContext } from '../../types';
import { ICONS } from '../icons';
import { defineTheme } from '../registry';

function renderMinimal({ mediaType }: ThemeRenderContext): HTMLElement {
  const root = document.createElement('div');
  root.className = `mp-root mp-theme-minimal mp-is-${mediaType}`;
  root.setAttribute('data-mp-root', '');
  root.setAttribute('tabindex', '0');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', mediaType === 'video' ? 'Video player' : 'Audio player');

  const isVideo = mediaType === 'video';

  root.innerHTML = `
    <div class="mp-media" data-mp-media></div>
    ${
      isVideo
        ? `
      <div class="mp-poster" data-mp-poster hidden></div>
      <button type="button" class="mp-center-play" data-mp-center-play aria-label="Play">
        ${ICONS.play}
      </button>
      <div class="mp-loader" data-mp-loader aria-hidden="true">${ICONS.spinner}</div>
      <div class="mp-subtitles" data-mp-subtitles aria-live="polite"></div>
    `
        : ''
    }
    <div class="mp-controls" data-mp-controls>
      <button type="button" class="mp-btn mp-btn-prev" data-mp-prev aria-label="Previous track" hidden>${ICONS.prev}</button>
      <button type="button" class="mp-btn mp-btn-play" data-mp-play aria-label="Play">${ICONS.play}</button>
      <button type="button" class="mp-btn mp-btn-next" data-mp-next aria-label="Next track" hidden>${ICONS.next}</button>
      <div class="mp-minimal-center">
        ${!isVideo ? `<span class="mp-track-title" data-mp-track-title>Audio</span>` : ''}
        <div class="mp-slider mp-progress" data-mp-progress>
          <div class="mp-slider-rail">
            <div class="mp-buffered" data-mp-buffered></div>
            <div class="mp-slider-markers" data-mp-slider-markers></div>
            <div class="mp-slider-fill" data-mp-slider-fill></div>
            <div class="mp-slider-thumb" data-mp-slider-thumb></div>
          </div>
          <div class="mp-preview" data-mp-preview>
            <div class="mp-preview-thumb" data-mp-preview-thumb hidden></div>
            <div class="mp-preview-chapter" data-mp-preview-chapter></div>
            <div class="mp-preview-time" data-mp-preview-time>00:00</div>
          </div>
        </div>
      </div>
      <div class="mp-time" data-mp-time>
        <span class="mp-time-current" data-mp-time-current>00:00</span>
        <span class="mp-time-sep">/</span>
        <span class="mp-time-duration" data-mp-time-duration>00:00</span>
      </div>
      <div class="mp-volume-group">
        <button type="button" class="mp-btn mp-btn-mute" data-mp-mute aria-label="Mute">${ICONS.volumeHigh}</button>
        <div class="mp-slider mp-volume-slider" data-mp-volume>
          <div class="mp-slider-rail">
            <div class="mp-slider-fill" data-mp-slider-fill></div>
            <div class="mp-slider-thumb" data-mp-slider-thumb></div>
          </div>
        </div>
      </div>
      <button type="button" class="mp-btn mp-btn-speed" data-mp-speed aria-label="Playback speed">1x</button>
      <button type="button" class="mp-btn mp-btn-cc" data-mp-cc aria-label="Subtitles" aria-pressed="false" hidden>${ICONS.subtitles}</button>
      ${
        isVideo
          ? `
        <button type="button" class="mp-btn mp-btn-pip" data-mp-pip aria-label="Picture in Picture" aria-pressed="false" hidden>${ICONS.pip}</button>
        <button type="button" class="mp-btn mp-btn-fullscreen" data-mp-fullscreen aria-label="Fullscreen" aria-pressed="false">${ICONS.fullscreen}</button>
      `
          : ''
      }
    </div>
  `;

  return root;
}

export const minimalTheme: ThemeDefinition = defineTheme({
  name: 'minimal',
  className: 'mp-theme-minimal',
  render: renderMinimal,
});
