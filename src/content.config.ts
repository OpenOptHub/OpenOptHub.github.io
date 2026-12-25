import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
  updates: defineCollection({
    loader: glob({ base: './src/content/updates', pattern: '*.json' }),
    schema: z.object({
      title: z.string().min(1),
      date: z.iso.date(),
      kind: z.enum(['Dataset release', 'Software release', 'Project', 'Publication']),
      summary: z.string().min(1),
      source: z.url({ protocol: /^https$/ }),
    }),
  }),
};
