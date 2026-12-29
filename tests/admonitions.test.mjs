// Admonitions dans le site généré (npm run generate) : la surcharge des composants de prose garde les paragraphes.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const page = new URL('../.output/public/cpanel/bases-de-donnees/mysql-distant/index.html', import.meta.url)

describe('admonitions générées', { skip: !existsSync(page) && 'site non généré' }, () => {
  const html = existsSync(page) ? readFileSync(page, 'utf8') : ''

  it('::warning de plusieurs paragraphes : un <p> par paragraphe, titre à part', () => {
    const block = html.match(/<aside data-admonition="warning"[\s\S]*?<\/aside>/)?.[0]
    assert.ok(block, 'admonition warning absente de la page')
    assert.match(block, /Un accès à distance occasionnel uniquement/)
    assert.ok((block.match(/<p[\s>]/g) ?? []).length >= 5, 'paragraphes fusionnés')
  })

  it('plus aucune admonition rendue en carte', () => {
    assert.doesNotMatch(html, /#title|#default/)
  })
})
