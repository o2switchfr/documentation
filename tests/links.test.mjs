import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'

const site = join(import.meta.dirname, '..', '.output', 'public')

const decode = value => value.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, '\'').replace(/&quot;/g, '"')

/** Le HTML sans les scripts : ils contiennent des données qui ressemblent à des liens. */
const html = file => readFileSync(file, 'utf-8').replace(/<script\b[\s\S]*?<\/script>/g, '')

function target(path) {
  const file = join(site, path)
  if (existsSync(file) && statSync(file).isFile()) return file
  const index = join(file, 'index.html')
  return existsSync(index) ? index : undefined
}

const ids = new Map()
function anchors(file) {
  if (!ids.has(file)) ids.set(file, new Set([...html(file).matchAll(/\sid="([^"]*)"/g)].map(match => decode(match[1]))))
  return ids.get(file)
}

it('aucun lien interne ni ancre cassés dans le site généré', { skip: !existsSync(site) && 'site non généré' }, () => {
  const pages = readdirSync(site, { recursive: true }).filter(file => file.endsWith('.html') && !/^(200|404)\.html$/.test(file))
  const broken = []
  let checked = 0
  for (const page of pages) {
    const from = join(site, page)
    for (const [, href] of html(from).matchAll(/<(?:a|img)\b[^>]*?\s(?:href|src)="([/#][^"]*)"/g)) {
      if (href.startsWith('//') || href.startsWith('/_')) continue
      const [path, hash] = decode(href).split('#')
      const file = path ? target(decodeURIComponent(path.split('?')[0])) : from
      checked++
      if (!file) broken.push(`${page} → ${href} (page absente)`)
      else if (hash && !anchors(file).has(decodeURIComponent(hash))) broken.push(`${page} → ${href} (ancre absente)`)
    }
  }
  assert.ok(checked > 1000)
  assert.deepEqual([...new Set(broken)], [])
})
