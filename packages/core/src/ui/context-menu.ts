import type { ContextMenuItem, IMPlayer } from '../types';

export class ContextMenu {
  private el: HTMLElement | null = null;
  private openAbort: AbortController | null = null;

  constructor(
    private player: IMPlayer,
    private getItems: () => ContextMenuItem[],
  ) {}

  show(e: MouseEvent): void {
    this.hide();

    const items = this.getItems();
    if (items.length === 0) return;

    const menu = document.createElement('div');
    menu.className = 'mp-context-menu';
    menu.setAttribute('tabindex', '-1');
    menu.appendChild(this.buildList(items, false));

    document.body.appendChild(menu);
    this.el = menu;

    this.position(menu, e.clientX, e.clientY);
    menu.focus({ preventScroll: true });

    this.openAbort = new AbortController();
    const { signal } = this.openAbort;

    const onOutsideClick = (evt: MouseEvent) => {
      if (this.el && !this.el.contains(evt.target as Node)) {
        this.hide();
      }
    };

    const onKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') {
        evt.preventDefault();
        this.hide();
      }
    };

    // Defer click listener so the opening contextmenu event doesn't immediately close it
    window.addEventListener('pointerdown', onOutsideClick, { signal, capture: true });
    window.addEventListener('resize', () => this.hide(), { signal });
    window.addEventListener('scroll', () => this.hide(), { signal, capture: true });
    window.addEventListener('keydown', onKeyDown, { signal });
  }

  hide(): void {
    this.openAbort?.abort();
    this.openAbort = null;
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
  }

  destroy(): void {
    this.hide();
  }

  private buildList(items: ContextMenuItem[], isSubmenu: boolean): HTMLUListElement {
    const ul = document.createElement('ul');
    ul.className = isSubmenu ? 'mp-context-sub' : 'mp-context-main';
    ul.setAttribute('role', 'menu');

    for (const item of items) {
      if (item.divider) {
        const sep = document.createElement('li');
        sep.className = 'mp-context-divider';
        sep.setAttribute('role', 'separator');
        ul.appendChild(sep);
        continue;
      }

      const li = document.createElement('li');
      li.className = 'mp-context-item';
      li.setAttribute('role', 'none');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mp-context-btn';
      btn.setAttribute('role', item.checked !== undefined ? 'menuitemradio' : 'menuitem');
      if (item.checked !== undefined) {
        btn.setAttribute('aria-checked', item.checked ? 'true' : 'false');
      }
      if (item.disabled) {
        btn.disabled = true;
      }

      const checkSpan = document.createElement('span');
      checkSpan.className = 'mp-context-check';
      checkSpan.textContent = item.checked ? '✓' : '';

      const labelSpan = document.createElement('span');
      labelSpan.className = 'mp-context-label';
      labelSpan.textContent = item.label ?? '';

      btn.appendChild(checkSpan);
      btn.appendChild(labelSpan);

      if (item.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'mp-context-shortcut';
        sc.textContent = item.shortcut;
        btn.appendChild(sc);
      } else if (item.children && item.children.length > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'mp-context-arrow';
        arrow.textContent = '›';
        btn.appendChild(arrow);
      }

      btn.addEventListener('click', (evt) => {
        evt.preventDefault();
        evt.stopPropagation();
        if (item.disabled) return;
        if (item.action) {
          item.action(this.player);
          this.hide();
        }
      });

      li.appendChild(btn);

      if (item.children && item.children.length > 0) {
        li.classList.add('mp-has-sub');
        li.appendChild(this.buildList(item.children, true));
      }

      ul.appendChild(li);
    }

    return ul;
  }

  private position(menu: HTMLElement, clientX: number, clientY: number): void {
    menu.classList.remove('mp-context-flip-x', 'mp-context-flip-y');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const rect = menu.getBoundingClientRect();

    let left = clientX + scrollX;
    let top = clientY + scrollY;

    if (clientX + rect.width > vw - 8) {
      menu.classList.add('mp-context-flip-x');
      left = Math.max(scrollX + 8, scrollX + vw - rect.width - 8);
    }
    if (clientY + rect.height > vh - 8) {
      menu.classList.add('mp-context-flip-y');
      top = Math.max(scrollY + 8, scrollY + vh - rect.height - 8);
    }

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }
}
