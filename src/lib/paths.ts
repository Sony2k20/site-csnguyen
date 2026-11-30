import { getRelativeLocaleUrl } from 'astro:i18n';
import { defaultLocale, locales, type Locale } from '../i18n/ui';

/** Entfernt das Sprachpräfix (z. B. `/en/projekte` → `projekte`). */
export function stripLocale(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] && (locales as readonly string[]).includes(parts[0]) && parts[0] !== defaultLocale) {
    parts.shift();
  }
  return parts.join('/');
}

/** Dieselbe Seite in einer anderen Sprache. */
export function localizedPath(pathname: string, target: Locale): string {
  return getRelativeLocaleUrl(target, stripLocale(pathname));
}
