import type { ThemeDefinition } from '../../types';
import { renderBaseMarkup } from '../none';
import { defineTheme } from '../registry';

export const basicTheme: ThemeDefinition = defineTheme({
  name: 'basic',
  className: 'mp-theme-basic',
  render(ctx) {
    return renderBaseMarkup(ctx, `mp-root mp-theme-basic mp-is-${ctx.mediaType}`);
  },
});
