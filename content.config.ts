import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: '**',
      schema: z.object({
        image: z.string().optional(),
        keywords: z.array(z.string()).optional(),
        tags: z.array(z.string()).optional(),
        hideToc: z.boolean().optional(),
        updatedAt: z.string().optional(),
        readingTime: z.number().optional(),
        tool: z.string().optional(),
        steps: z.number().optional()
      })
    })
  }
})
