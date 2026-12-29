import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { it } from 'node:test'
import { sourceUrl } from '../shared/source-url.ts'

const repo = 'https://github.com/o2switchfr/documentation'

it('vise le fichier Markdown de la page, préfixes d\'ordre compris', () => {
  assert.equal(sourceUrl(repo, '01.cpanel/03.emails/01.adresse-email'), `${repo}/blob/main/content/01.cpanel/03.emails/01.adresse-email.md`)
})

it('désigne un fichier présent dans ce dépôt', () => {
  const file = sourceUrl(repo, '04.guides/10.webmastering/03.https-forcer').split('/blob/main/')[1]
  assert.ok(existsSync(new URL(`../${file}`, import.meta.url)))
})
