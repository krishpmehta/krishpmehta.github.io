import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const link = z.string().url().or(z.literal('')).nullable().default('');
export const collections = {
  // one file, one piece in The Dispatch; files that start with _ are ignored
  dispatch: defineCollection({
    loader: glob({ pattern: '[^_]*.md', base: './src/content/dispatch' }),
    schema: z.object({
      title: z.string(),
      summary: z.string(),                  // one sentence under the headline
      date: z.coerce.date(),
      draft: z.boolean().default(false),    // true: not published
      sample: z.boolean().default(false),   // true: filler text, hidden from search engines
    }),
  }),
  // plain pages: pages/about.md becomes /about/
  pages: defineCollection({
    loader: glob({ pattern: '[^_]*.md', base: './src/content/pages' }),
    schema: z.object({ title: z.string(), summary: z.string() }),
  }),
  settings: defineCollection({
    loader: glob({ pattern: 'settings.yaml', base: './src/content' }),
    schema: z.object({
      name: z.string(),
      description: z.string(),
      writer: z.string(),
      column: z.array(z.object({ title: z.string(), text: z.string() })),   // the narrow column in The Dispatch
      email: z.string().email(),
      sentences: z.array(z.string()).min(1),
      links: z.object({ linkedin: link, github: link, spotify: link, letterboxd: link, instagram: link }),
    }),
  }),
};
