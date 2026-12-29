// Tests de la recherche, portés de l'ancienne documentation (tests/search.test.mjs).
// Ils interrogent l'index prérendu : npm run generate, puis npm test.
// Pendant le développement : SEARCH_INDEX=chemin/vers/search-index.json npm test
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { POPULAR_PAGES } from '../app/utils/sections.ts'
import { createEngine, excerptOf } from '../shared/search/engine.ts'

const INDEX_PATH = process.env.SEARCH_INDEX ?? new URL('../.output/public/search-index.json', import.meta.url).pathname
/** Part minimale de pages retrouvées dans le top 3 : tolère quelques titres ambigus. */
const MIN_RATE = 0.95

const available = existsSync(INDEX_PATH)
const data = available ? JSON.parse(readFileSync(INDEX_PATH, 'utf8')) : { sections: [], pages: [] }
/** Pages mises en avant par le site (POPULAR_PAGES), passées au moteur comme dans l'application. */
const featured = POPULAR_PAGES.map(page => page.to.replace(/\/$/, ''))
const engine = createEngine(data, featured)
const search = query => engine.search(query)
const rankOf = (query, url) => {
  const index = search(query).findIndex(row => row.page === url)
  return index < 0 ? Infinity : index + 1
}

describe('recherche', { skip: available ? false : `index introuvable (${INDEX_PATH}) : lancez npm run generate` }, () => {
  describe('requêtes courantes', () => {
    it('trouve un mot à peine commencé', () => {
      assert.match(search('cloudfl')[0].page, /cloudflare/)
    })

    it('ignore la ponctuation isolée', () => {
      assert.ok(rankOf('Comment se connecter sur cPanel ?', '/guides/cpanel/comment-se-connecter') <= 3)
    })

    it('retrouve une page par un mot-clé absent de son texte', () => {
      assert.ok(rankOf('sftp', '/cpanel/fichiers/comptes-ftp') <= 3)
      assert.ok(rankOf('crontab', '/cpanel/outils-avances/tache-planifiee-cron') <= 3)
    })

    it('tolère une faute de frappe', () => {
      assert.ok(rankOf('certficat', '/cpanel/securite/certificat-ssl') <= 3)
    })

    it('renvoie un seul résultat par page', () => {
      const pages = search('certificat ssl').map(row => row.page)
      assert.equal(new Set(pages).size, pages.length)
    })

    it('affiche un extrait seulement quand le titre ne correspond pas', () => {
      const [titleMatch] = search('cloudfl')
      assert.equal(titleMatch.excerpt, undefined)
      const bodyOnly = search('retour automatique').find(row => row.excerpt)
      assert.ok(bodyOnly, 'aucun extrait trouvé pour une correspondance dans le texte')
      assert.ok(bodyOnly.excerpt.length <= 140, `extrait trop long : ${bodyOnly.excerpt.length} caractères`)
    })

    it('donne la description de la page quand le titre correspond (pas d\'extrait)', () => {
      const [row] = search('cloudfl')
      assert.equal(row.excerpt, undefined)
      assert.ok(row.summary && row.summary.length > 10, 'description attendue sous le titre')
      assert.ok(row.summary.length <= 140, `description trop longue : ${row.summary.length}`)
    })

    it('titre de page pour chaque résultat, la section trouvée dans la ligne de contexte', () => {
      const rows = search('cloudflare')
      const titles = rows.map(row => row.title)
      assert.equal(new Set(titles).size, titles.length, `titres en double : ${titles.join(' | ')}`)
      const section = rows.find(row => row.url.includes('#'))
      assert.ok(section, 'un résultat qui pointe vers une section')
      assert.match(section.summary ?? section.excerpt ?? '', /^Section « /)
    })

    it('ne rapproche pas un mot absent du site de mots sans rapport', () => {
      // « résilier » ne doit pas trouver « résulter », « régulier » ou « relier ».
      assert.deepEqual(search('résilier'), [])
    })

    it('trouve « perdu » quand on cherche « oublié »', () => {
      const rank = rankOf('mot de passe oublié', '/guides/cpanel/mot-de-passe-perdu')
      assert.ok(rank <= 3, `rang ${rank}`)
    })

    it('répond à un site lent par une page de performance', () => {
      assert.match(search('wordpress lent')[0]?.url ?? '', /pagespeed|litespeed|xtremcache|tiger-cache|php-x-ray|redis|memcached/)
    })

    it('trouve un nom écrit en un mot quand on le tape en deux', () => {
      assert.ok(rankOf('tiger move', '/cpanel/o2switch/tigermove-deplacer-site') === 1)
    })

    it('garde la création d\'adresse dans les deux premiers résultats pour « mail » ou « email »', () => {
      assert.ok(rankOf('email', '/cpanel/emails/adresse-email') <= 2)
      assert.ok(rankOf('mail', '/cpanel/emails/adresse-email') <= 3)
    })

    it('trouve un nom composé par l\'une de ses parties', () => {
      assert.equal(rankOf('move', '/cpanel/o2switch/tigermove-deplacer-site'), 1)
      assert.ok(rankOf('protect', '/cpanel/o2switch/tiger-protect-waf') <= 3)
      assert.ok(rankOf('speed', '/cpanel/o2switch/litespeed-cache-webadc') <= 3)
    })

    it('ne renvoie rien pour une saisie sans sens', () => {
      assert.deepEqual(search('zzzxx'), [])
    })
  })

  describe('extrait affiché sous chaque résultat', () => {
    it('contient le mot cherché, même quand le titre correspond déjà', () => {
      const [row] = search('cloudfl')
      assert.match(row.passage, /cloudfl/i)
      assert.ok(row.passage.length <= 140)
    })

    it('se centre sur un mot de trois lettres', () => {
      const text = `${'Une phrase sans rapport. '.repeat(10)}Le certificat SSL est gratuit.`
      assert.match(excerptOf(text, ['ssl']), /SSL/)
    })
  })

  describe('pages principales d\'abord', () => {
    it('« email » donne la création d\'adresse avant les guides par logiciel', () => {
      assert.equal(search('email')[0].page, '/cpanel/emails/adresse-email')
    })

    it('« wordpress » donne la rubrique et l\'installation en tête', () => {
      const top = search('wordpress').slice(0, 2).map(row => row.page).sort()
      assert.deepEqual(top, ['/guides/wordpress', '/guides/wordpress/comment-installer-wordpress'])
    })

    it('une page mise en avant ne passe pas devant une requête précise qui vise une autre page', () => {
      assert.equal(search('configurer email iphone')[0].page, '/guides/emails/client/configurer-iphone')
      assert.equal(search('wordpress mot de passe perdu')[0].page, '/guides/wordpress/mot-de-passe-administrateur-perdu')
    })
  })

  describe('recherche dans l\'URL', () => {
    it('retrouve une page par un mot du slug absent du titre', () => {
      assert.ok(rankOf('import massif', '/cpanel/emails/import-massif-compte-email') <= 3)
      assert.ok(rankOf('filtre antispam', '/cpanel/emails/filtre-antispam') <= 3)
    })

    it('place les pages « ceder-… » devant les correspondances approximatives', () => {
      const top = search('céder').slice(0, 2).map(row => row.page)
      assert.ok(top.every(url => url.startsWith('/espace-client/trade/')), `top 2 : ${top.join(' | ')}`)
    })

    it('retrouve une page par un début de mot du slug', () => {
      assert.ok(rankOf('import mass', '/cpanel/emails/import-massif-compte-email') <= 3)
    })

    it('retrouve une page par un mot du slug avec une faute de frappe', () => {
      assert.ok(rankOf('import masif', '/cpanel/emails/import-massif-compte-email') <= 3)
    })
  })

  describe('retrouver chaque page', () => {
    const words = title => title.split(/[\s'’]+/).filter(word => /^[\p{L}\d._]+$/u.test(word))
    const variants = {
      'par son titre complet': title => title,
      'par un début de mot': (title, longest) => title.replace(longest, longest.slice(0, Math.max(3, Math.ceil(longest.length * 0.6)))),
      'avec une faute de frappe': (title, longest) =>
        title.replace(longest, longest.slice(0, 2) + longest[3] + longest[2] + longest.slice(4))
    }

    for (const [name, build] of Object.entries(variants)) {
      it(`au moins ${MIN_RATE * 100} % des pages sont trouvées ${name}`, () => {
        const failures = []
        let total = 0
        for (const page of data.pages) {
          const longest = [...words(page.title)].sort((a, b) => b.length - a.length)[0]
          if (!longest || longest.length < 6) continue
          total += 1
          const query = build(page.title, longest)
          if (rankOf(query, page.path) > 3) failures.push(query)
        }
        const rate = (total - failures.length) / total
        assert.ok(rate >= MIN_RATE, `${failures.length}/${total} pages non trouvées, par exemple : ${failures.slice(0, 5).join(' | ')}`)
      })
    }
  })

  describe('couverture intégrale du site', () => {
    /** Chemins des pages du contenu (préfixes numériques retirés), comme Nuxt Content les calcule. */
    const contentPaths = (dir = new URL('../content', import.meta.url).pathname, base = '') =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const name = entry.name.replace(/^\d+\./, '')
        if (entry.isDirectory()) return contentPaths(join(dir, entry.name), `${base}/${name}`)
        if (!entry.name.endsWith('.md')) return []
        return [name === 'index.md' ? base || '/' : `${base}/${name.slice(0, -3)}`]
      })

    it('chaque page du contenu est dans l\'index, avec au moins une section', () => {
      const indexed = new Set(data.pages.map(page => page.path))
      const withSections = new Set(data.sections.map(section => section.id.split('#')[0]))
      const missing = contentPaths().filter(path => !indexed.has(path) || !withSections.has(path))
      assert.deepEqual(missing, [], `pages absentes de l'index : ${missing.slice(0, 5).join(', ')}`)
    })

    it('les mots rares de la fin d\'une page longue la retrouvent (le contenu n\'est pas tronqué)', () => {
      const byPage = Map.groupBy(data.sections, section => section.id.split('#')[0])
      const wordsOf = text => new Set(text.toLowerCase().split(/[^\p{L}]+/u).filter(word => word.length >= 7))
      // Nombre de pages où apparaît chaque mot : les mots rares identifient un passage précis.
      const pagesWith = new Map()
      for (const [, sections] of byPage) {
        for (const word of wordsOf(sections.map(section => section.content).join(' '))) pagesWith.set(word, (pagesWith.get(word) ?? 0) + 1)
      }
      const longPages = [...byPage].filter(([, sections]) => sections.length >= 5)
      const failures = []
      for (const [page, sections] of longPages) {
        const rare = [...wordsOf(sections.at(-1).content)].sort((a, b) => pagesWith.get(a) - pagesWith.get(b)).slice(0, 3)
        if (rare.length < 3) continue
        const query = rare.join(' ')
        if (rankOf(query, page) > 3) failures.push(`${page} ← « ${query} »`)
      }
      const rate = 1 - failures.length / longPages.length
      assert.ok(rate >= MIN_RATE, `${failures.length}/${longPages.length} pages non retrouvées par leur fin, par exemple : ${failures.slice(0, 3).join(' | ')}`)
    })
  })

  describe('saisies inhabituelles', () => {
    const weird = ['', ' ', '*', ':', '~1', '^2', '+mail', '(mail)', 'title:mail', '"', '\\', 'a', '😀', 'de la', '...', 'a'.repeat(500), 'mot '.repeat(60), '<script>alert(1)</script>', '\u0000']

    for (const query of weird) {
      it(`ne plante pas sur ${JSON.stringify(query.slice(0, 24))}`, () => {
        assert.doesNotThrow(() => search(query))
      })
    }
  })
})
