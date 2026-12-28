import assert from 'node:assert/strict'
import { test } from 'node:test'
import { descriptionIssue, imagesWithoutAlt, duplicateTitles, orphanPages, internalLinks } from './checks.mjs'

test('description : absente, trop courte ou trop longue', () => {
  assert.equal(descriptionIssue(undefined), 'description absente')
  assert.equal(descriptionIssue('Trop court'), 'description trop courte (10 caractères, minimum 50)')
  assert.equal(descriptionIssue('x'.repeat(170)), 'description trop longue (170 caractères, maximum 160)')
  assert.equal(descriptionIssue('Une description de longueur raisonnable pour un moteur de recherche.'), undefined)
})

test('images sans texte alternatif', () => {
  const body = '::doc-image\n---\nsrc: "/img/a.png"\nalt: "A"\n---\n::\n\n::doc-image\n---\nsrc: "/img/b.png"\n---\n::\n\n![](/img/c.png)\n![C](/img/d.png)\n'
  assert.deepEqual(imagesWithoutAlt(body), ['/img/b.png', '/img/c.png'])
})

test('titres en double', () => {
  assert.deepEqual(duplicateTitles([{ path: '/a', title: 'X' }, { path: '/b', title: 'X' }, { path: '/c', title: 'Y' }]), [['X', ['/a', '/b']]])
})

test('liens internes d\'une page, sans ancre ni slash final', () => {
  assert.deepEqual(internalLinks('[a](/cpanel/emails/) [b](/guides/ssh/#cle) [c](https://x.fr) :::card{to="/questions/"}'), ['/cpanel/emails', '/guides/ssh', '/questions'])
})

test('pages orphelines : hors navigation et sans lien entrant', () => {
  const pages = [
    { path: '/a', inNavigation: true, links: ['/c'] },
    { path: '/b', inNavigation: false, links: [] },
    { path: '/c', inNavigation: false, links: [] }
  ]
  assert.deepEqual(orphanPages(pages), ['/b'])
})
