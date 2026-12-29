import assert from 'node:assert/strict'
import { it } from 'node:test'
import { linkFolders, promoteToTop } from '../app/utils/navigation.ts'

const tree = [
  { title: 'Hébergement', path: '/cpanel/' },
  { title: 'Guides', path: '/guides/', children: [
    { title: 'Pour commencer', path: '/guides/pour-commencer/' },
    { title: 'Emails', path: '/guides/emails/' }
  ] }
]

it('remonte une page en tête de la navigation, retirée de sa rubrique, sans changer son URL', () => {
  const out = promoteToTop(tree, '/guides/pour-commencer', 'i-tabler-rocket')
  assert.deepEqual(out[0], { title: 'Pour commencer', path: '/guides/pour-commencer/', icon: 'i-tabler-rocket' })
  assert.deepEqual(out[2].children.map(item => item.title), ['Emails'])
  assert.equal(tree[1].children.length, 2)
})

it('laisse la navigation intacte quand la page n\'existe pas', () => {
  assert.deepEqual(promoteToTop(tree, '/absente', 'i-tabler-rocket'), tree)
})

it('un dossier avec une page devient cliquable, son entrée « Vue d\'ensemble » disparaît', () => {
  const [linked, bare] = linkFolders([
    { title: 'Emails', path: '/emails/', children: [
      { title: 'Vue d\'ensemble', path: '/emails/' },
      { title: 'Adresse', path: '/emails/adresse/' }
    ] },
    { title: 'DNS', path: '/dns/', children: [{ title: 'Cloudflare', path: '/dns/cloudflare/' }] }
  ], new Set(['/emails', '/emails/adresse', '/dns/cloudflare']))
  assert.equal(linked.linked, true)
  assert.deepEqual(linked.children.map(item => item.title), ['Adresse'])
  assert.equal(bare.linked, false)
  assert.equal(bare.children.length, 1)
})
