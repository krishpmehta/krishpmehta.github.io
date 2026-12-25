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
      pages: z.number().optional(),         // only on a Wrapped deck: it is slides, not text
    }),
  }),
  // plain pages: pages/about.md becomes /about/
  pages: defineCollection({
    loader: glob({ pattern: '[^_]*.md', base: './src/content/pages' }),
    schema: z.object({ title: z.string(), summary: z.string() }),
  }),
  // the globe on the desk: one pin per place, in the order he went
  places: defineCollection({
    loader: glob({ pattern: 'places.yaml', base: './src/content' }),
    schema: z.object({
      places: z.array(z.object({
        name: z.string(),
        when: z.string(),
        note: z.string().default(''),
        lat: z.number().min(-90).max(90),
        lon: z.number().min(-180).max(180),
        photos: z.string().optional(),        // a folder in src/content/places/
        alt: z.array(z.string()).default([]), // what each photo shows, in the same order
      })).min(1),
    }),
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
