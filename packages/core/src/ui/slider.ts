import { clamp } from '../util';

export interface SliderOptions {
  el: HTMLElement;
  axis?: 'x' | 'y';
  label?: string;
  step?: number;
  initialValue?: number;
  formatValueText?: (percent: number) => string;
  onInput?: (percent: number) => void;
  onChange?: (percent: number) => void;
  onHover?: (percent: number, rect: DOMRect) => void;
  onLeave?: () => void;
}

export class Slider {
  private el: HTMLElement;
  private fillEl: HTMLElement | null;
  private thumbEl: HTMLElement | null;
  private markersEl: HTMLElement | null;
  private axis: 'x' | 'y';
  private step: number;
  private value = 0;
  private dragging = false;
  private abortController = new AbortController();
  private formatValueText?: (percent: number) => string;
  private onInput?: (percent: number) => void;
  private onChange?: (percent: number) => void;
  private onHover?: (percent: number, rect: DOMRect) => void;
  private onLeave?: () => void;

  constructor(options: SliderOptions) {
    this.el = options.el;
    this.axis = options.axis ?? 'x';
    this.step = options.step ?? 5;
    this.formatValueText = options.formatValueText;
    this.onInput = options.onInput;
    this.onChange = options.onChange;
    this.onHover = options.onHover;
    this.onLeave = options.onLeave;

    this.fillEl = this.el.querySelector('[data-mp-slider-fill]');
    this.thumbEl = this.el.querySelector('[data-mp-slider-thumb]');
    this.markersEl = this.el.querySelector('[data-mp-slider-markers]');

    this.el.setAttribute('role', 'slider');
    this.el.setAttribute('tabindex', '0');
    this.el.setAttribute('aria-valuemin', '0');
    this.el.setAttribute('aria-valuemax', '100');
    this.el.setAttribute('aria-orientation', this.axis === 'x' ? 'horizontal' : 'vertical');
    if (options.label) {
      this.el.setAttribute('aria-label', options.label);
    }

    this.setValue(options.initialValue ?? 0);
    this.bindEvents();
  }

  get isDragging(): boolean {
    return this.dragging;
  }

  getValue(): number {
    return this.value;
  }

  setValue(percent: number): void {
    const next = clamp(percent, 0, 100);
    this.value = next;

    const pct = `${next}%`;
    if (this.fillEl) {
      if (this.axis === 'x') {
        this.fillEl.style.width = pct;
      } else {
        this.fillEl.style.height = pct;
      }
    }
    if (this.thumbEl) {
      if (this.axis === 'x') {
        this.thumbEl.style.left = pct;
      } else {
        this.thumbEl.style.bottom = pct;
      }
    }

    this.el.setAttribute('aria-valuenow', String(Math.round(next)));
    if (this.formatValueText) {
      this.el.setAttribute('aria-valuetext', this.formatValueText(next));
    }
  }

  setMarkers(percents: number[]): void {
    if (!this.markersEl) return;
    this.markersEl.innerHTML = '';
    for (const p of percents) {
      if (p <= 0 || p >= 100) continue;
      const tick = document.createElement('span');
      tick.className = 'mp-chapter-marker';
      tick.style.left = `${clamp(p, 0, 100)}%`;
      this.markersEl.appendChild(tick);
    }
  }

  destroy(): void {
    this.abortController.abort();
    this.dragging = false;
  }

  private bindEvents(): void {
    const { signal } = this.abortController;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      this.dragging = true;
      this.el.classList.add('mp-is-dragging');
      this.el.setAttribute('data-dragging', '');
      this.el.focus({ preventScroll: true });
      try {
        this.el.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic events in tests may not have an active pointerId
      }
      const pct = this.percentFromPointer(e);
      this.setValue(pct);
      this.onInput?.(pct);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = this.el.getBoundingClientRect();
      const pct = this.percentFromPointer(e, rect);
      if (this.dragging) {
        this.setValue(pct);
        this.onInput?.(pct);
      }
      this.onHover?.(pct, rect);
    };

    const finishDrag = (e: PointerEvent) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.el.classList.remove('mp-is-dragging');
      this.el.removeAttribute('data-dragging');
      try {
        if (this.el.hasPointerCapture?.(e.pointerId)) {
          this.el.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      this.onChange?.(this.value);
    };

    const handlePointerLeave = () => {
      if (!this.dragging) {
        this.onLeave?.();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      let next: number | null = null;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowUp':
          next = clamp(this.value + this.step, 0, 100);
          break;
        case 'ArrowLeft':
        case 'ArrowDown':
          next = clamp(this.value - this.step, 0, 100);
          break;
        case 'PageUp':
          next = clamp(this.value + this.step * 2, 0, 100);
          break;
        case 'PageDown':
          next = clamp(this.value - this.step * 2, 0, 100);
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = 100;
          break;
        default:
          return;
      }
      e.preventDefault();
      e.stopPropagation();
      this.setValue(next);
      this.onInput?.(next);
      this.onChange?.(next);
    };

    this.el.addEventListener('pointerdown', handlePointerDown, { signal });
    this.el.addEventListener('pointermove', handlePointerMove, { signal });
    this.el.addEventListener('pointerup', finishDrag, { signal });
    this.el.addEventListener('pointercancel', finishDrag, { signal });
    this.el.addEventListener('pointerleave', handlePointerLeave, { signal });
    this.el.addEventListener('keydown', handleKeyDown, { signal });
  }

  private percentFromPointer(e: PointerEvent, providedRect?: DOMRect): number {
    const rect = providedRect ?? this.el.getBoundingClientRect();
    if (this.axis === 'x') {
      if (rect.width <= 0) return 0;
      return clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    }
    if (rect.height <= 0) return 0;
    return clamp(((rect.bottom - e.clientY) / rect.height) * 100, 0, 100);
  }
}
