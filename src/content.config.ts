import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_SLUGS } from './site';

// Each article is one Markdown file in src/content/articles.
// The file name becomes the URL, e.g. kisan-mandi-bhav-sach.md -> /kisan-mandi-bhav-sach/
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(CATEGORY_SLUGS),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string(),
    // staff = our reporter; citizen = a citizen writer's story, checked by an editor
    authorType: z.enum(['staff', 'citizen']).default('staff'),
    // For citizen stories: what the editor verified.
    verifiedNote: z.string().optional(),
    sources: z.array(z.object({ title: z.string(), url: z.string() })).default([]),
    featured: z.boolean().default(false),
    // Sample articles show a clear "नमूना" (sample) label.
    sample: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
