import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

// Sans jeu de caractères déclaré, un navigateur affiche « Ã© » à la place de « é » dans les fichiers texte.
it('le serveur annonce l\'UTF-8 pour les fichiers lus par les assistants IA', () => {
  const htaccess = readFileSync('public/.htaccess', 'utf-8')
  assert.match(htaccess, /^AddCharset UTF-8 \.txt \.md$/m)
})
