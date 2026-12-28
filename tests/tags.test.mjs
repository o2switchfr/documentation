import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { parse } from 'yaml'
import { TAGS } from '../app/utils/tags.ts'

const root = join(import.meta.dirname, '..')

it('chaque tag utilisé dans le contenu a sa page, et chaque page de tag a des pages', () => {
  const used = new Set(globSync('content/**/*.md', { cwd: root }).flatMap((file) => {
    const frontmatter = readFileSync(join(root, file), 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
    return parse(frontmatter)?.tags ?? []
  }))
  assert.deepEqual([...used].sort(), TAGS.map(tag => tag.slug).sort())
})
