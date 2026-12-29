import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { it } from 'node:test'

// Associations par défaut de Nuxt UI (générées par `nuxt prepare`), complétées par celles du site.
globalThis.defineAppConfig = config => config
const { default: appConfig } = await import('../app/app.config.ts')
const { default: defaults } = await import('../.nuxt/ui/prose/code-icon.ts')
const ICONS = { ...defaults, ...appConfig.ui.prose.codeIcon }
const set = JSON.parse(readFileSync('node_modules/@iconify-json/vscode-icons/icons.json', 'utf-8'))
const exists = name => name in set.icons || name in (set.aliases ?? {})

/** Titres des blocs de code : ```lang [titre] */
const titles = readdirSync('content', { recursive: true })
  .filter(file => file.endsWith('.md'))
  .flatMap(file => [...readFileSync(`content/${file}`, 'utf-8').matchAll(/^\s*`{3,}[\w-]*\s*\[(.+?)\]/gm)].map(match => match[1]))

/** Même règle que le composant CodeIcon de Nuxt UI. */
function iconFor(title) {
  const clean = title.replace(/\s*\(.*\)\s*$/, '')
  const extension = clean.includes('.') && clean.split('.').pop()
  const name = clean.split('/').pop()
  return ICONS[name.toLowerCase()] ?? (extension && (ICONS[extension] ?? `i-vscode-icons-file-type-${extension}`))
}

it('chaque titre de bloc de code désigne une icône qui existe, ou aucune', () => {
  assert.ok(titles.length > 0)
  const missing = titles.filter((title) => {
    const icon = iconFor(title)
    return icon && icon.startsWith('i-vscode-icons-') && !exists(icon.replace('i-vscode-icons-', ''))
  })
  assert.deepEqual([...new Set(missing)], [])
})
