// Le zoom demande chaque capture sans dimensions : la génération statique doit aussi produire cette variante.
// Lit le site généré : npm run generate, puis npm test.
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, it } from 'node:test'

const IPX = new URL('../.output/public/_ipx/', import.meta.url).pathname

describe('zoom des images', { skip: existsSync(IPX) ? false : 'site non généré : lancez npm run generate' }, () => {
  it('chaque capture affichée a sa variante agrandie', () => {
    const missing = readdirSync(IPX)
      .filter(dir => dir.startsWith('f_webp&q_80&s_'))
      .flatMap(dir => readdirSync(join(IPX, dir), { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => relative(join(IPX, dir), join(entry.parentPath, entry.name))))
      .filter(image => image.startsWith('img/docs/') && !existsSync(join(IPX, 'f_webp&q_80', image)))
    assert.equal(missing.length, 0, `${missing.length} variantes absentes, par exemple : ${missing.slice(0, 3).join(', ')}`)
  })
})
