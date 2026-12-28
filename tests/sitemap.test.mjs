import assert from 'node:assert/strict'
import { it } from 'node:test'
import { sitemapXml } from '../shared/sitemap.ts'

const site = 'https://faq.o2switch.fr'

it('liste chaque page en adresse absolue, avec le slash final et la date de mise à jour', () => {
  const xml = sitemapXml(site, [
    { path: '/cpanel/emails/adresse-email', updatedAt: '2026-12-09T15:41:02+01:00' },
    { path: '/questions' }
  ])
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  assert.ok(xml.includes(`<url><loc>${site}/cpanel/emails/adresse-email/</loc><lastmod>2026-12-09T15:41:02+01:00</lastmod></url>`))
  assert.ok(xml.includes(`<url><loc>${site}/questions/</loc></url>`))
})

it('contient l\'accueil une seule fois', () => {
  const home = `<loc>${site}/</loc>`
  assert.equal(sitemapXml(site, []).split(home).length, 2)
  assert.equal(sitemapXml(site, [{ path: '/' }]).split(home).length, 2)
})
