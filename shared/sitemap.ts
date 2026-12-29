type SitemapPage = {
  path: string
  updatedAt?: string
}

/** Plan du site pour les moteurs de recherche. L'accueil n'est pas une page de contenu : il est ajouté ici. */
export function sitemapXml(siteUrl: string, pages: SitemapPage[]): string {
  const all = pages.some(page => page.path === '/') ? pages : [{ path: '/' }, ...pages]
  const urls = all.map((page: SitemapPage) => {
    const location = `${siteUrl}${page.path.replace(/\/?$/, '/')}`
    const modified = page.updatedAt ? `<lastmod>${page.updatedAt}</lastmod>` : ''
    return `<url><loc>${location}</loc>${modified}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`
}
