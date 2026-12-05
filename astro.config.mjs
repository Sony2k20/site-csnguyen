// @ts-check
import { readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';

/**
 * Entwürfe liegen in src/drafts, aufgebaut wie src/pages: src/drafts/entwuerfe/hero/index.astro
 * wird /entwuerfe/hero. Nur der Dev-Server liefert sie aus, ins Image kommen sie nicht.
 * Ordner und Dateien mit „_“ vorn sind wie in src/pages keine Seiten.
 * @type {import('astro').AstroIntegration}
 */
const drafts = {
  name: 'drafts',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      const root = new URL('./src/drafts/', import.meta.url);
      for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
        const path = file.replaceAll('\\', '/');
        if (!path.endsWith('.astro') || path.split('/').some((part) => part.startsWith('_'))) continue;
        const pattern = `/${path.replace(/\.astro$/, '').replace(/(^|\/)index$/, '')}`;
        injectRoute({ pattern, entrypoint: `./src/drafts/${path}` });
      }
    },
  },
};

export default defineConfig({
  site: 'https://csnguyen.de',
  integrations: [drafts],
  i18n: {
    locales: ['de', 'en'],
    defaultLocale: 'de',
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
