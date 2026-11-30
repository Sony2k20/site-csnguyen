import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/ui';

export type Project = CollectionEntry<'projects'> & { slug: string };

/** Alle Projects einer Sprache, sortiert nach `order`. */
export async function getProjects(locale: Locale): Promise<Project[]> {
  const entries = await getCollection('projects', (entry) => entry.id.startsWith(`${locale}/`));
  return entries
    .map((entry) => ({ ...entry, slug: entry.id.slice(locale.length + 1) }))
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getFeaturedProjects(locale: Locale): Promise<Project[]> {
  return (await getProjects(locale)).filter((p) => p.data.featured);
}
