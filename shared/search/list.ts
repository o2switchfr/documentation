import type { SearchRow } from './engine'

export type GroupedItem = {
  id: string
  /** Adresse canonique, avec slash final avant l'ancre. */
  to: string
  title: string
  /** Deuxième ligne : la suite du chemin après la rubrique, ou la page pour une section. */
  path: string
  /** Troisième ligne : le passage de la page qui correspond. */
  excerpt: string
  isSection: boolean
}

export type ResultGroup = {
  label: string
  items: GroupedItem[]
}

const OTHER = 'Autres pages'

/** Adresse canonique : slash final sur le chemin, ancre conservée. */
function canonical(url: string): string {
  const [path = '', hash] = url.split('#')
  const withSlash = path.endsWith('/') ? path : `${path}/`
  return hash ? `${withSlash}#${hash}` : withSlash
}

/**
 * Regroupe les résultats par rubrique (premier niveau du fil d'Ariane), dans l'ordre du meilleur résultat
 * de chaque rubrique ; l'ordre de pertinence est conservé à l'intérieur d'un groupe.
 */
export function groupResults(rows: SearchRow[], trailOf: (page: string) => string[]): ResultGroup[] {
  const groups = new Map<string, GroupedItem[]>()
  for (const row of rows) {
    const [section = OTHER, ...rest] = trailOf(row.page)
    const items = groups.get(section) ?? []
    items.push({
      id: row.url,
      to: canonical(row.url),
      title: row.section ?? row.title,
      path: row.section ? row.title : rest.join(' › '),
      excerpt: row.passage ?? '',
      isSection: Boolean(row.section)
    })
    groups.set(section, items)
  }
  return [...groups].map(([label, items]) => ({ label, items }))
}
