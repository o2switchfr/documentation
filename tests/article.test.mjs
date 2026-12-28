import { existsSync, readFileSync } from 'node:fs'
import { test as nodeTest } from 'node:test'
import assert from 'node:assert/strict'

const output = new URL('../.output/public/', import.meta.url)
// Site généré seulement : ignorés tant que npm run generate n'a pas tourné.
const test = (name, run) => nodeTest(name, { skip: !existsSync(output) && 'site non généré : lancez npm run generate' }, run)
const read = path => readFileSync(new URL(path, output), 'utf8')

test('les cartes précédent / suivant nomment la rubrique, pas « Vue d’ensemble »', () => {
  const html = read('guides/wordpress/mot-de-passe-administrateur-perdu/index.html')
  const titles = [...html.matchAll(/data-slot="linkTitle"[^>]*>(.*?)<\/p>/g)].map(match => match[1].replace(/<!--.*?-->/g, '').trim())

  assert.ok(titles.includes('Questions fréquentes'), titles.join(' | '))
  assert.ok(!titles.some(title => title.startsWith('Vue d')), titles.join(' | '))
})

test('l’index des tags annonce le nombre de pages de chaque tag', () => {
  const tags = read('tags/index.html')

  assert.ok((tags.match(/>\s*\d+ pages?\s*</g)?.length ?? 0) > 10)
})

test('une page de tag a le fil d’Ariane des articles, qui ramène à tous les tags', () => {
  const tag = read('tags/cache/index.html')

  assert.match(tag, /aria-label="fil d&#39;Ariane"/)
  assert.match(tag, /href="\/tags\/"/)
})
