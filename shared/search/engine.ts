/**
 * Moteur de la recherche : un résultat par page, classé par pertinence.
 *
 * Porté de l'ancienne documentation (src/theme/SearchBar/rank.ts et engine.ts), sur MiniSearch :
 * chaque section est indexée avec le titre de sa page ; la section principale porte aussi la description,
 * les mots-clés et les mots de l'URL. Les sections d'une même page sont ensuite fusionnées, et un mot
 * présent tel quel dans un titre, un mot-clé ou l'URL donne un bonus (la tolérance aux fautes ferait
 * sinon remonter « IP » pour « wp »).
 *
 * Module sans dépendance à Nuxt : il est testé directement par node --test (tests/search.test.mjs).
 */
import MiniSearch from 'minisearch'
import { fold } from './text.ts'

export { fold }

export type SearchSection = {
  id: string
  title: string
  titles: string[]
  content: string
  level: number
}

export type SearchPage = {
  path: string
  title: string
  description?: string | null
  keywords?: string[] | null
  tags?: string[] | null
}

export type SearchIndex = {
  sections: SearchSection[]
  pages: SearchPage[]
}

export type SearchRow = {
  /** Chemin de la page. */
  page: string
  /** Adresse de destination : la page, ou la section la plus pertinente (#ancre). */
  url: string
  title: string
  /** Titres parents de la section (le titre de la page quand le résultat est une section). */
  titles: string[]
  level: number
  /** Passage du texte qui correspond, seulement quand ni les titres ni les mots-clés ne correspondent. */
  excerpt?: string
  /** Description courte de la page, affichée quand il n'y a pas d'extrait. */
  summary?: string
  /** Phrase de la page autour du mot cherché, ou sa description quand le texte ne le contient pas. */
  passage: string
  /** Titre de la section trouvée, quand le résultat pointe vers une section. */
  section?: string
  /** Mots de la requête et termes trouvés, pour le surlignage. */
  tokens: string[]
}

type IndexedSection = {
  id: string
  page: string
  level: number
  pageTitle: string
  sectionTitle: string
  content: string
  description: string
  keywords: string
  slug: string
}

/** Poids par champ : titre de page, mots-clés, URL, titre de section, description, contenu. */
const BOOST = { pageTitle: 5, keywords: 4.5, slug: 4, sectionTitle: 2.5, description: 2, content: 1 }
const TITLE_FIELDS = new Set(['pageTitle', 'sectionTitle', 'keywords', 'slug'])
/** Bonus quand un mot de la requête figure tel quel dans un titre, un mot-clé ou l'URL. */
const EXACT_BONUS = 1.6
/** Poids des sections suivantes d'une même page dans le score de la page. */
const CONTRIBUTION_DECAY = [1, 0.5, 0.25]
/** Page principale du sujet : mise en avant par le site, ou rubrique qui porte le nom cherché. */
const FEATURED_BONUS = 1.6
const HUB_BONUS = 1.8
/** Pénalité quand seule une partie des mots de la requête correspond. */
const PARTIAL_PENALTY = 0.4
const MAX_TOKENS = 8
const MAX_RESULTS = 10
const EXCERPT_LENGTH = 120

const STOP_WORDS = new Set([
  'a', 'au', 'aux', 'avec', 'ce', 'ces', 'comment', 'dans', 'de', 'des', 'du', 'en', 'est', 'et', 'il', 'je', 'l',
  'la', 'le', 'les', 'leur', 'ma', 'mes', 'mon', 'ne', 'on', 'ou', 'par', 'pas', 'pour', 'qu', 'que', 'qui', 'sa',
  'se', 'ses', 'son', 'sur', 'ta', 'te', 'un', 'une', 'vos', 'votre', 'vous', 'y', 'd', 'j', 'm', 'n', 's', 't'
])

/** Mots qu'un lecteur emploie à la place de ceux des pages (sans accents). */
const SYNONYMS: Record<string, string[]> = {
  lent: ['lenteur', 'performance', 'vitesse'],
  lente: ['lenteur', 'performance', 'vitesse'],
  oublie: ['perdu']
}

/** Coupe un texte à environ `max` caractères, sur une fin de mot. */
function truncate(text: string, max = 130): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.lastIndexOf(' ', max)
  return `${clean.slice(0, cut > 0 ? cut : max)}…`
}

/** Un nom composé et ses parties : « TigerMove » se trouve aussi par « move », « WPTiger » par « tiger ». */
function nameParts(term: string): string[] {
  const parts = term.split(/(?<=\p{Ll})(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})/u)
  return [fold(term), ...(parts.length > 1 ? parts.filter(part => part.length >= 3).map(fold) : [])]
}

function words(text: string): Set<string> {
  return new Set(text.split(/[^\p{L}\p{N}_]+/u).filter(Boolean).flatMap(nameParts))
}

/** Mots utiles de la requête : ponctuation retirée, mots vides ignorés sauf s'il ne reste qu'eux. */
export function tokenize(input: string): string[] {
  const tokens = fold(input).split(/[^\p{L}\p{N}_]+/u).filter(Boolean)
  const meaningful = tokens.filter(token => !STOP_WORDS.has(token))
  return (meaningful.length > 0 ? meaningful : tokens).slice(0, MAX_TOKENS)
}

/** Extrait d'environ 120 caractères autour du premier mot de la requête trouvé dans le texte. */
export function excerptOf(text: string, tokens: string[]): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  const lower = fold(clean)
  let index = -1
  for (const token of tokens) {
    // On raccourcit le mot pour retrouver ses variantes (« tâche » → « tâches »).
    for (let length = token.length; length >= Math.min(4, token.length) && index < 0; length--) {
      index = lower.indexOf(token.slice(0, length))
    }
    if (index >= 0) break
  }
  let start = Math.max(0, index - 40)
  if (start > 0) {
    const space = clean.indexOf(' ', start)
    start = space >= 0 && space < index ? space + 1 : start
  }
  let end = Math.min(clean.length, start + EXCERPT_LENGTH)
  if (end < clean.length) {
    const space = clean.lastIndexOf(' ', end)
    end = space > start ? space : end
  }
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`
}

export function createEngine(data: SearchIndex, featured: string[] = []) {
  const pages = new Map(data.pages.map(page => [page.path, page]))
  const featuredPages = new Set(featured)
  /** Pages qui en contiennent d'autres : /guides/wordpress, /cpanel/emails… */
  const hubs = new Set(data.pages.map(page => page.path.slice(0, page.path.lastIndexOf('/'))))

  const documents: IndexedSection[] = data.sections.map((section) => {
    const page = section.id.split('#')[0] ?? section.id
    const meta = pages.get(page)
    const isMain = section.level === 1
    return {
      id: section.id,
      page,
      level: section.level,
      pageTitle: meta?.title ?? section.titles[0] ?? section.title,
      sectionTitle: isMain ? '' : section.title,
      content: section.content,
      description: isMain ? meta?.description ?? '' : '',
      keywords: isMain ? [...(meta?.keywords ?? []), ...(meta?.tags ?? [])].join(' ') : '',
      slug: isMain ? page.split(/[/-]/).join(' ') : ''
    }
  })
  const byId = new Map(documents.map(doc => [doc.id, doc]))

  const miniSearch = new MiniSearch<IndexedSection>({
    fields: Object.keys(BOOST),
    storeFields: ['page'],
    processTerm: nameParts,
    // La saisie n'est pas découpée : « TigerMove » tapé tel quel reste un seul mot.
    searchOptions: { processTerm: term => fold(term) }
  })
  miniSearch.addAll(documents)

  function query(tokens: string[], combineWith: 'AND' | 'OR') {
    // Chaque mot vaut aussi pour ses synonymes. Les seuils de tolérance évitent les rapprochements sans rapport
    // (« résilier » → « relier », « lent » → « let »).
    const words = (list: string[]) => ({
      combineWith,
      queries: list.map((token, index) => ({
        combineWith: 'OR' as const,
        queries: [token, ...(SYNONYMS[token] ?? [])],
        prefix: index === list.length - 1 || token.length >= 6
      }))
    })
    // Deux mots voisins valent aussi pour un nom écrit d'un seul tenant (« tiger move » → « TigerMove »).
    const joined = tokens.slice(1).map((token, i) => words([...tokens.slice(0, i), tokens[i] + token, ...tokens.slice(i + 2)]))
    return miniSearch.search({ combineWith: 'OR', queries: [words(tokens), ...joined] }, {
      boost: BOOST,
      fuzzy: term => (SYNONYMS[term] ? false : term.length >= 9 ? 2 : term.length >= 4 ? 1 : false)
    })
  }

  function search(input: string, max = MAX_RESULTS): SearchRow[] {
    const tokens = tokenize(input)
    if (tokens.length === 0) return []

    let results = query(tokens, 'AND')
    let penalty = 1
    if (results.length === 0 && tokens.length > 1) {
      results = query(tokens, 'OR')
      penalty = PARTIAL_PENALTY
    }

    // Fusion par page : la meilleure section compte entièrement, les suivantes de moins en moins.
    const grouped = new Map<string, typeof results>()
    for (const result of results) {
      const page = (result as unknown as { page: string }).page
      const list = grouped.get(page) ?? []
      list.push(result)
      grouped.set(page, list)
    }

    const rows: { score: number, row: SearchRow }[] = []
    for (const [page, hits] of grouped) {
      hits.sort((a, b) => b.score - a.score)
      let score = hits.slice(0, CONTRIBUTION_DECAY.length).reduce((sum, hit, i) => sum + hit.score * (CONTRIBUTION_DECAY[i] ?? 0), 0)

      const main = documents.find(doc => doc.page === page && doc.level === 1) ?? byId.get(hits[0]!.id)!
      const exactWords = new Set([...words(main.pageTitle), ...words(main.keywords), ...words(main.slug)])
      for (const hit of hits) {
        for (const word of words(byId.get(hit.id)?.sectionTitle ?? '')) exactWords.add(word)
      }
      if ([...tokens, ...tokens.slice(1).map((token, i) => tokens[i] + token)].some(token => exactWords.has(token))) {
        score *= EXACT_BONUS
        if (featuredPages.has(page)) score *= FEATURED_BONUS
      }
      if (hubs.has(page) && tokens.includes(fold(page.slice(page.lastIndexOf('/') + 1)))) score *= HUB_BONUS

      const best = hits[0]!
      const bestDoc = byId.get(best.id)!
      // Termes réellement trouvés (« certificat » pour « certficat ») : surlignage et choix de l'extrait.
      const matched = [...new Set([...tokens, ...best.terms])]
      const matchedFields = new Set(Object.values(best.match).flat())
      const titleMatched = [...matchedFields].some(field => TITLE_FIELDS.has(field))
      const isSection = bestDoc.level > 1 && matchedFields.has('sectionTitle')

      const passage = excerptOf(bestDoc.content, matched)
      const passageMatches = matched.some(token => fold(passage).includes(token))
      const description = pages.get(page)?.description

      rows.push({
        score: score * penalty,
        row: {
          page,
          url: isSection ? bestDoc.id : page,
          // Toujours le titre de la page : plusieurs pages peuvent avoir une section du même nom.
          title: bestDoc.pageTitle,
          titles: [],
          level: 1,
          excerpt: titleMatched ? undefined : passage,
          passage: passageMatches || !description ? passage : truncate(description),
          section: isSection ? bestDoc.sectionTitle : undefined,
          summary: isSection
            ? `Section « ${bestDoc.sectionTitle} »`
            : titleMatched && pages.get(page)?.description ? truncate(pages.get(page)!.description!) : undefined,
          tokens: matched
        }
      })
    }

    return rows.sort((a, b) => b.score - a.score).slice(0, max).map(({ row }) => row)
  }

  return { search }
}
