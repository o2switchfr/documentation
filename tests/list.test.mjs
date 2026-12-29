import assert from 'node:assert/strict'
import { it } from 'node:test'
import { groupResults } from '../shared/search/list.ts'

const TRAILS = {
  '/cpanel/securite/certificat-ssl': ['Hébergement Web', 'Sécurité'],
  '/cpanel/o2switch/xtremcache-varnish': ['Hébergement Web', 'Outils Exclusifs'],
  '/questions/comment-installer-certificat-lets-encrypt': ['Questions fréquentes']
}
const trailOf = path => TRAILS[path] ?? []

const row = (page, title, section, passage) => ({ page, url: section ? `${page}#s` : page, title, section, passage, titles: [], level: 1, tokens: [] })

it('groupe par rubrique dans l\'ordre du meilleur résultat, chemin sans la rubrique', () => {
  const groups = groupResults([
    row('/questions/comment-installer-certificat-lets-encrypt', 'Installer Let\'s Encrypt'),
    row('/cpanel/securite/certificat-ssl', 'Gestion des certificats SSL')
  ], trailOf)
  assert.deepEqual(groups.map(group => group.label), ['Questions fréquentes', 'Hébergement Web'])
  assert.equal(groups[1].items[0].path, 'Sécurité')
  assert.equal(groups[0].items[0].path, '')
})

it('un résultat de section : la section en titre, sa page en deuxième ligne', () => {
  const [group] = groupResults([
    row('/cpanel/o2switch/xtremcache-varnish', 'xtremCache', 'CloudFlare ou autres CDN')
  ], trailOf)
  assert.deepEqual(group.items[0], {
    id: '/cpanel/o2switch/xtremcache-varnish#s',
    to: '/cpanel/o2switch/xtremcache-varnish/#s',
    title: 'CloudFlare ou autres CDN',
    path: 'xtremCache',
    excerpt: '',
    isSection: true
  })
})

it('chemin sous la rubrique et extrait sur deux lignes distinctes', () => {
  const [group] = groupResults([
    row('/questions/comment-installer-certificat-lets-encrypt', 'Installer Let\'s Encrypt', undefined, 'Tutoriel pour générer un certificat SSL')
  ], trailOf)
  assert.equal(group.items[0].path, '')
  assert.equal(group.items[0].excerpt, 'Tutoriel pour générer un certificat SSL')
})
