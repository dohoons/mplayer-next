import { ICONS, registerSkin, type SkinDefinition } from '@dohoons/mplayer';

/**
 * Example 3rd-party custom skin demonstrating `registerSkin()` extensibility.
 * Uses only standard `data-mp-*` slots so every feature works automatically.
 */
export const studioTapeSkin: SkinDefinition = {
  name: 'studio-tape',
  className: 'mp-skin-studio-tape',
  render({ mediaType }) {
    const root = document.createElement('div');
    root.className = `mp-root mp-skin-studio-tape mp-is-${mediaType}`;
    root.setAttribute('tabindex', '0');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'Studio Tape Player');

    root.innerHTML = `
      <div class="mp-media" data-mp-media></div>
      <div class="mp-poster" data-mp-poster hidden></div>
      <button type="button" class="mp-center-play" data-mp-center-play aria-label="Play">${ICONS.play}</button>
      <div class="mp-loader" data-mp-loader aria-hidden="true">${ICONS.spinner}</div>
      <div class="mp-subtitles" data-mp-subtitles aria-live="polite"></div>
      <div class="mp-controls mp-tape-bar" data-mp-controls>
        <div class="mp-tape-top">
          <span class="mp-tape-badge">CUSTOM SKIN · TAPE</span>
          <span class="mp-chapter-pill" data-mp-chapter-label></span>
          <div class="mp-time">
            <span class="mp-time-current" data-mp-time-current>00:00</span>
            <span class="mp-time-sep">/</span>
            <span class="mp-time-duration" data-mp-time-duration>00:00</span>
          </div>
        </div>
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
        <div class="mp-tape-actions">
          <div class="mp-tape-group">
            <button type="button" class="mp-btn" data-mp-prev aria-label="Previous" hidden>${ICONS.prev}</button>
            <button type="button" class="mp-btn" data-mp-play aria-label="Play">${ICONS.play}</button>
            <button type="button" class="mp-btn" data-mp-next aria-label="Next" hidden>${ICONS.next}</button>
          </div>
          <div class="mp-tape-group">
            <div class="mp-volume-group">
              <button type="button" class="mp-btn" data-mp-mute aria-label="Mute">${ICONS.volumeHigh}</button>
              <div class="mp-slider mp-volume-slider" data-mp-volume>
                <div class="mp-slider-rail">
                  <div class="mp-slider-fill" data-mp-slider-fill></div>
                  <div class="mp-slider-thumb" data-mp-slider-thumb></div>
                </div>
              </div>
            </div>
            <button type="button" class="mp-btn mp-btn-speed" data-mp-speed aria-label="Speed">1x</button>
            <button type="button" class="mp-btn" data-mp-cc aria-label="Subtitles" aria-pressed="false" hidden>${ICONS.subtitles}</button>
            <button type="button" class="mp-btn mp-btn-pip" data-mp-pip aria-label="PiP" aria-pressed="false" hidden>${ICONS.pip}</button>
            <button type="button" class="mp-btn" data-mp-fullscreen aria-label="Fullscreen" aria-pressed="false">${ICONS.fullscreen}</button>
          </div>
        </div>
      </div>
    `;

    return root;
  },
};

registerSkin(studioTapeSkin);
