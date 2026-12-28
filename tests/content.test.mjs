// Qualité du contenu : applique scripts/quality/checks.mjs à toutes les pages de content/.
// Les anomalies déjà connues sont listées dans tests/fixtures/content-baseline.json : seule une nouvelle anomalie
// fait échouer le test. Après correction ou ajout volontaire : UPDATE_BASELINE=1 npm test
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, it } from 'node:test'
import { parse } from 'yaml'
import { descriptionIssue, duplicateTitles, imagesWithoutAlt, internalLinks, orphanPages } from '../scripts/quality/checks.mjs'

const root = new URL('..', import.meta.url).pathname
const BASELINE = join(root, 'tests/fixtures/content-baseline.json')

const walk = (dir, base = '') => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const name = entry.name.replace(/^\d+\./, '')
  if (entry.isDirectory()) return walk(join(dir, entry.name), `${base}/${name}`)
  if (!entry.name.endsWith('.md')) return []
  return [{ file: join(dir, entry.name), path: name === 'index.md' ? base || '/' : `${base}/${name.slice(0, -3)}` }]
})

const pages = walk(join(root, 'content')).map(({ file, path }) => {
  const [, frontmatter = '', body = ''] = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
  const meta = parse(frontmatter) ?? {}
  // Le fil d'Ariane de chaque page relie ses dossiers parents : ils comptent comme des liens entrants.
  const ancestors = path.split('/').slice(1, -1).map((_, i, parts) => `/${parts.slice(0, i + 1).join('/')}`)
  return { path, title: meta.title ?? '', description: meta.description, inNavigation: meta.navigation !== false, body, links: [...internalLinks(body), ...ancestors] }
})

const issues = [
  ...pages.flatMap(page => [descriptionIssue(page.description)].filter(Boolean).map(issue => `${page.path} : ${issue}`)),
  ...pages.flatMap(page => imagesWithoutAlt(page.body).map(src => `${page.path} : image sans texte alternatif ${src}`)),
  ...duplicateTitles(pages).map(([title, paths]) => `titre en double « ${title} » : ${paths.join(', ')}`),
  ...orphanPages(pages).map(path => `${path} : page orpheline (hors navigation et sans lien entrant)`)
].sort()

if (process.env.UPDATE_BASELINE) writeFileSync(BASELINE, `${JSON.stringify(issues, null, 2)}\n`)
const baseline = new Set(existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : [])

describe('qualité du contenu', () => {
  it('aucune nouvelle anomalie (descriptions, textes alternatifs, titres, pages orphelines)', () => {
    const added = issues.filter(issue => !baseline.has(issue))
    assert.deepEqual(added, [], `nouvelles anomalies :\n  ${added.join('\n  ')}`)
  })

  it('la référence ne liste que des anomalies encore présentes (sinon : UPDATE_BASELINE=1 npm test)', () => {
    const current = new Set(issues)
    const fixed = [...baseline].filter(issue => !current.has(issue))
    assert.deepEqual(fixed, [], `anomalies corrigées à retirer de la référence :\n  ${fixed.join('\n  ')}`)
  })

  it('aucune image de public/img inutilisée', () => {
    const used = pages.map(page => page.body).join('\n')
    const sources = readdirSync(join(root, 'app'), { recursive: true }).filter(file => /\.(vue|ts|css)$/.test(file))
      .map(file => readFileSync(join(root, 'app', file), 'utf8')).join('\n')
    const toolIcons = [...readFileSync(join(root, 'app/utils/cpanel-tools.ts'), 'utf8').matchAll(/icon:\s*"([^"]+)"/g)].map(m => `/img/docs/tools/${m[1]}.png`)
    const images = readdirSync(join(root, 'public/img'), { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile() && /\.(png|jpe?g|webp|svg|gif)$/.test(entry.name))
      .map(entry => `/${relative(join(root, 'public'), join(entry.parentPath, entry.name))}`)
    const unused = images.filter(image => !used.includes(image) && !sources.includes(image) && !toolIcons.includes(image))
    if (process.env.UPDATE_BASELINE) writeFileSync(join(root, 'tests/fixtures/unused-images.json'), `${JSON.stringify(unused.sort(), null, 2)}\n`)
    const known = new Set(JSON.parse(readFileSync(join(root, 'tests/fixtures/unused-images.json'), 'utf8')))
    assert.deepEqual(unused.filter(image => !known.has(image)), [], 'nouvelles images inutilisées')
  })
})
