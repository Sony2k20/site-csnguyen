import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Ein Project liegt pro Sprache als eigene Datei vor: projects/<locale>/<slug>.md
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['client', 'side']),
    // Client Projects werden nur über die Branche genannt, außer die Nennung ist freigegeben.
    industry: z.string().optional(),
    focusArea: z.enum(['software-engineering', 'platform-devops', 'applied-ai']),
    summary: z.string(),
    year: z.number().int(),
    stack: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number().int().default(0),
  }),
});

export const collections = { projects };
