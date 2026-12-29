import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { LLMS_GUIDE, llmsGuideMarkdown } from '../shared/llms-guide.ts'

const content = join(import.meta.dirname, '..', 'content')

/** Adresses des pages, d'après les fichiers de content/ (préfixes d'ordre retirés). */
function pages(dir = content, base = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = entry.name.replace(/^\d+\./, '')
    if (entry.isDirectory()) return pages(join(dir, entry.name), `${base}/${name}`)
    return name === 'index.md' ? [`${base}/`] : [`${base}/${name.replace(/\.md$/, '')}/`]
  })
}

it('indique ce qui est impossible, ce qui se fait seul et quand écrire au support', () => {
  const titles = LLMS_GUIDE.map(section => section.title)
  assert.ok(titles.some(title => /mutualisé/.test(title)))
  assert.ok(titles.some(title => /aide du support au besoin/.test(title)))
  assert.ok(titles.some(title => /Contacter le support/.test(title)))
})

it('ne renvoie qu\'à des pages existantes', () => {
  assert.ok(existsSync(content))
  const known = new Set(pages())
  const links = [...llmsGuideMarkdown().matchAll(/\]\(https:\/\/faq\.o2switch\.fr([^)]*)\)/g)].map(match => match[1])
  assert.ok(links.length > 10)
  assert.deepEqual(links.filter(link => !known.has(link)), [])
})
