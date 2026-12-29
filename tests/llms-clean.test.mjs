import assert from 'node:assert/strict'
import { it } from 'node:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { cleanMarkdown, cleanRawMarkdown } from '../shared/llms-clean.ts'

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

/* Les fichiers /raw/*.md écrivent les composants sous forme de balises. */
const raw = markdown => cleanRawMarkdown(markdown, id => tools[id], 'https://faq.o2switch.fr')

it('balises : une capture devient une image à l’adresse complète', () => {
  assert.equal(raw('<doc-image :height="10" alt="Le bouton &#x22;Créer&#x22;" src="/img/a.png">\n\n\n\n</doc-image>'), '![Le bouton "Créer"](https://faq.o2switch.fr/img/a.png)')
})

it('balises : encadrés, onglets et cartes gardent leur titre et leur texte', () => {
  assert.equal(raw('<warning title="Avant tout">\n\nSauvegardez.\n\n</warning>'), '**Attention : Avant tout**\n\nSauvegardez.')
  assert.equal(raw('<tabs>\n<tabs-item label="Étape 1">\n\nCliquez.\n\n</tabs-item>\n</tabs>'), '**Étape 1**\n\nCliquez.')
  assert.equal(raw('<card-group className="x">\n<card title="Une question" to="/questions/a/">\n\nRéponse.\n\n</card>\n</card-group>'), '**[Une question](https://faq.o2switch.fr/questions/a/)**\n\nRéponse.')
})

it('balises : outils, vidéos, badges et icônes', () => {
  assert.equal(raw('<tool-card tool="o2switch-wp-tiger">\n\n\n\n</tool-card>'), '- [WPTiger](https://faq.o2switch.fr/cpanel/o2switch/wptiger/)')
  assert.equal(raw('Avant.\n\n<preview-tool-card tool="raw_access">\n\n\n\n</preview-tool-card>\n\nAprès.'), 'Avant.\n\nAprès.')
  assert.equal(raw('<youtube-video id="abc" title="Créer un email">\n\n\n\n</youtube-video>'), '[Vidéo : Créer un email](https://www.youtube.com/watch?v=abc)')
  assert.equal(raw('<u-badge color="neutral" label="2 articles">\n\n\n\n</u-badge>'), '**(2 articles)**')
  assert.equal(raw('Cliquez sur "<icon name="i-tabler-dots">\n\n\n\n</icon>" puis `Générer`<badge>\n\n1\n\n</badge>.'), 'Cliquez sur "" puis `Générer` **(1)**.')
})

it('balises : les blocs de code et les adresses entre chevrons restent intacts', () => {
  const source = '```text\nFrom: <adresse-expedition@site.fr>\n<note title="x">\n```'
  assert.equal(raw(source), source)
})

const folder = '.output/public/raw'
it('aucun fichier /raw ne contient de balise de composant', { skip: !existsSync(folder) && 'site non généré' }, () => {
  const tag = /^:{3,}\s*$|<\/?(?:doc-image|u-badge|card|card-group|tool-card|preview-tool-card|note|tip|warning|caution|callout|icon|youtube-video|tabs|tabs-item|badge)(?=[\s>])/m
  const dirty = readdirSync(folder, { recursive: true })
    .filter(file => file.endsWith('.md'))
    .filter(file => tag.test(readFileSync(`${folder}/${file}`, 'utf-8').replace(/^\s*(`{3,})[\s\S]*?^\s*\1/gm, '')))
  assert.deepEqual(dirty, [])
})
