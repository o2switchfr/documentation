import type { ContentSearchResult, ContentSearchStatus } from '@nuxt/ui'
import type { SearchIndex, SearchRow, createEngine } from '#shared/search/engine'
import { fold } from '#shared/search/text'

const ENTITIES: Record<string, string> = { '&#39;': '\'', '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>' }
const decode = (text: string) => text.replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g, entity => ENTITIES[entity] ?? entity)

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Entoure de <mark> les mots qui commencent par un mot de la requête. */
export function highlightTerms(text: string, tokens: string[]): string {
  return highlight(escapeHtml(text), tokens)
}

/** Entoure de <mark> les mots qui commencent par un mot de la requête (sanitizeSnippet de Nuxt UI échappe le reste). */
function highlight(text: string, tokens: string[]): string {
  return text.replace(/[\p{L}\p{N}_]+/gu, word => tokens.some(token => fold(word).startsWith(token)) ? `<mark>${word}</mark>` : word)
}

/**
 * Résultat pour UContentSearch : une page (niveau 1, chemin calculé par Nuxt UI depuis la navigation),
 * ou une section (niveau 2, icône # ; la page qui la contient en deuxième ligne).
 */
function toResult(row: SearchRow): ContentSearchResult {
  const title = row.section ? `Section « ${row.section} »` : row.title
  return {
    id: row.url,
    title,
    titles: [],
    level: row.section ? 2 : 1,
    content: row.section ? row.title : '',
    snippets: {
      title: highlight(title, row.tokens)
    }
  }
}

/**
 * Recherche de la documentation pour UContentSearch (props search et search-status) :
 * un résultat par page, classé par shared/search/engine.ts. L'index n'est chargé qu'à la première recherche.
 */
export function useDocsSearch() {
  const status = useState<ContentSearchStatus>('docs-search-status', () => 'idle')
  let engine: ReturnType<typeof createEngine> | undefined
  let loading: Promise<void> | undefined

  function load() {
    // Moteur et index chargés à la première recherche seulement : MiniSearch ne pèse pas sur chaque page.
    loading ??= Promise.all([$fetch<SearchIndex>('/search-index.json'), import('#shared/search/engine')])
      .then(([data, { createEngine }]) => {
        const featured = POPULAR_PAGES.map(page => page.to.replace(/\/$/, ''))
        engine = createEngine({
          pages: data.pages.map(page => ({ ...page, title: decode(page.title), description: page.description ? decode(page.description) : page.description })),
          sections: data.sections.map(section => ({
            ...section,
            title: decode(section.title),
            titles: section.titles.map(decode),
            content: decode(section.content)
          }))
        }, featured)
        status.value = 'ready'
      })
      .catch((error: unknown) => {
        status.value = 'error'
        loading = undefined
        throw error
      })
    if (status.value === 'idle') status.value = 'loading'
    return loading
  }

  async function search(query: string): Promise<ContentSearchResult[]> {
    await load()
    return engine?.search(query).map(toResult) ?? []
  }

  /** Résultats bruts du moteur (un par page), pour un affichage groupé par rubrique. */
  async function searchRows(query: string): Promise<SearchRow[]> {
    await load()
    return engine?.search(query) ?? []
  }

  return { search, searchRows, status, load }
}
