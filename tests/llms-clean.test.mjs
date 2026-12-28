import assert from 'node:assert/strict'
import { it } from 'node:test'
import { cleanMarkdown } from '../shared/llms-clean.ts'

const tools = { 'o2switch-wp-tiger': { name: 'WPTiger', url: 'https://faq.o2switch.fr/cpanel/o2switch/wptiger/' } }
const clean = markdown => cleanMarkdown(markdown, id => tools[id])

it('remplace une capture par une image Markdown', () => {
  const source = '::doc-image\n---\nheight: 720\nalt: Accueil de WPTiger avec la liste\n  des sites\nsrc: https://faq.o2switch.fr/a.png\ntitle: Accueil\n---\n::'
  assert.equal(clean(source), '![Accueil de WPTiger avec la liste des sites](https://faq.o2switch.fr/a.png)')
})

it('garde le texte des encadrés et annonce leur nature', () => {
  assert.equal(clean(':::warning\nSauvegardez avant.\n:::'), '**Attention :**\n\nSauvegardez avant.')
  assert.equal(clean(':::note{title="Offres compatibles"}\nToutes.\n:::'), '**Remarque : Offres compatibles**\n\nToutes.')
})

it('garde le titre des onglets et retire leur indentation', () => {
  const source = ':::tabs\n  :::tabs-item{label="Étape 1"}\n  Cliquez.\n  :::\n:::'
  assert.equal(clean(source), '**Étape 1**\n\nCliquez.')
})

it('transforme les cartes d’outils en liens et retire les aperçus', () => {
  assert.equal(clean(':tool-card{tool="o2switch-wp-tiger"}'), '- [WPTiger](https://faq.o2switch.fr/cpanel/o2switch/wptiger/)')
  assert.equal(clean('Avant.\n\n:preview-tool-card{tool="o2switch-wp-tiger"}\n\nAprès.'), 'Avant.\n\nAprès.')
})

it('nettoie les composants et les attributs en ligne', () => {
  assert.equal(clean(':u-badge{.rounded-full color="error" label="1"} Production :br'), '**(1)** Production')
  assert.equal(clean('La corbeille :icon{name="i-tabler-trash"} supprime [A]{.badge.badge--danger}.'), 'La corbeille supprime **(A)**.')
  assert.equal(clean('Ouvrir <http://monsite.fr>{rel="&#x22;nofollow&#x22;"} puis valider.'), 'Ouvrir <http://monsite.fr> puis valider.')
  assert.equal(clean('Voir [o2switch](https://www.o2switch.fr/){rel="&#x22;nofollow&#x22;"}.'), 'Voir [o2switch](https://www.o2switch.fr/).')
  assert.equal(clean(':youtube-video{#abc123 title="Créer un email"}'), '[Vidéo : Créer un email](https://www.youtube.com/watch?v=abc123)')
})

it('retire les ancres de page, dont l’adresse serait fausse hors de la page', () => {
  assert.equal(clean('[confiez la zone\nà Cloudflare](https://faq.o2switch.fr/#zone-dns).'), 'confiez la zone\nà Cloudflare.')
})

it('ne touche pas aux blocs de code', () => {
  const source = '```bash\necho "::note{title}"  :br\n```'
  assert.equal(clean(source), source)
})
