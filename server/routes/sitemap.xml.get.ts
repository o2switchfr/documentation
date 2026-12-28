import { queryCollection } from '@nuxt/content/server'
import { sitemapXml } from '#shared/sitemap'

/** Plan du site, prérendu au build. Les pages d'étiquettes en sont absentes : robots.txt les écarte. */
export default defineEventHandler(async (event) => {
  const pages = await queryCollection(event, 'docs').where('extension', '=', 'md').select('path', 'updatedAt').all()
  setHeader(event, 'content-type', 'application/xml')
  return sitemapXml('https://faq.o2switch.fr', pages)
})
