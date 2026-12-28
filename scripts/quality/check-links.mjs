#!/usr/bin/env node
/**
 * Vérifie les liens externes du contenu (hors CI : passe par le réseau).
 *
 *   npm run check:links
 *
 * Une requête HEAD (puis GET si refusée) par URL distincte, 6 en parallèle, 10 s maximum chacune.
 * Écrit le rapport dans liens-externes.md et sort en erreur s'il y a des liens morts (404, erreurs réseau…).
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const CONCURRENCY = 6
const TIMEOUT = 10_000

const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(path.join(dir, entry.name)) : entry.name.endsWith('.md') ? [path.join(dir, entry.name)] : [])

const usages = new Map()
for (const file of walk(path.join(root, 'content'))) {
  const body = fs.readFileSync(file, 'utf8')
  for (const [, url] of body.matchAll(/\]\((https?:\/\/[^)\s]+)\)|\bto="(https?:\/\/[^"]+)"/g).map(m => [m[0], m[1] ?? m[2]])) {
    const list = usages.get(url) ?? []
    list.push(path.relative(path.join(root, 'content'), file))
    usages.set(url, list)
  }
}

async function check(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const response = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT), headers: { 'User-Agent': 'o2switch-doc-link-check' } })
      if (response.ok) return { url, status: response.status }
      if (method === 'GET' || ![403, 405, 501].includes(response.status)) return { url, status: response.status }
    } catch (error) {
      if (method === 'GET') return { url, status: error.name === 'TimeoutError' ? 'délai dépassé' : error.cause?.code ?? error.message }
    }
  }
  return { url, status: 'inconnu' }
}

const urls = [...usages.keys()]
const results = []
for (let i = 0; i < urls.length; i += CONCURRENCY) {
  results.push(...await Promise.all(urls.slice(i, i + CONCURRENCY).map(check)))
}

// 400, 401, 403 et 429 viennent souvent d'une protection anti-robot ou d'une page de connexion : à vérifier à la main.
const BLOCKED = new Set([400, 401, 403, 429])
const failed = results.filter(result => typeof result.status !== 'number' || result.status >= 400)
const broken = failed.filter(result => !BLOCKED.has(result.status))
const blocked = failed.filter(result => BLOCKED.has(result.status))
const table = rows => ['| Lien | Statut | Pages |', '| --- | --- | --- |', ...rows.map(({ url, status }) => `| ${url} | ${status} | ${usages.get(url).join(', ')} |`)]
const lines = [
  '# Liens externes',
  '',
  `Généré par \`npm run check:links\` le ${new Date().toLocaleDateString('fr-FR')} : ${urls.length} liens distincts, ${broken.length} morts, ${blocked.length} à vérifier à la main.`,
  '',
  '## Liens morts',
  '',
  ...(broken.length ? table(broken) : ['Aucun.']),
  '',
  '## À vérifier à la main (protection anti-robot ou page de connexion probable)',
  '',
  ...(blocked.length ? table(blocked) : ['Aucun.'])
]
fs.writeFileSync(path.join(root, 'liens-externes.md'), `${lines.join('\n')}\n`)
console.log(`${urls.length} liens externes vérifiés : ${broken.length} morts, ${blocked.length} à vérifier (rapport : liens-externes.md).`)
process.exitCode = broken.length ? 1 : 0
