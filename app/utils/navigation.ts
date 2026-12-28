import type { ContentNavigationItem } from '@nuxt/content'
import { withoutTrailingSlash, withTrailingSlash } from 'ufo'

/**
 * Chemins de navigation avec slash final, la forme canonique des URLs (celle de l'ancien site et d'Apache).
 * Sans cela, la page courante n'est ni surlignée ni dépliée dans la barre latérale.
 */
export function withTrailingSlashes(items: ContentNavigationItem[]): ContentNavigationItem[] {
  return items.map(item => ({
    ...item,
    path: withTrailingSlash(item.path),
    ...(item.children ? { children: withTrailingSlashes(item.children) } : {})
  }))
}

export type DocsNavItem = ContentNavigationItem & {
  /** Dossier qui a sa propre page : son libellé est un lien, le chevron seul déplie. */
  linked?: boolean
  children?: DocsNavItem[]
}

/**
 * Rend cliquables les dossiers qui ont une page, et retire l'entrée qui y menait (« Vue d'ensemble »),
 * devenue un doublon du libellé.
 */
export function linkFolders(items: ContentNavigationItem[], pagePaths: Set<string>): DocsNavItem[] {
  return items.map((item) => {
    if (!item.children) return item
    const own = withoutTrailingSlash(item.path)
    const linked = pagePaths.has(own)
    const children = item.children.filter(child => child.children || !linked || withoutTrailingSlash(child.path) !== own)
    return { ...item, linked, children: linkFolders(children, pagePaths) }
  })
}

/** Dossier dont le seul enfant est sa propre page (wptiger, webmail) : une simple entrée, sans niveau inutile. */
export function collapseSingleIndex(items: ContentNavigationItem[]): ContentNavigationItem[] {
  return items.map((item) => {
    if (!item.children) return item
    const [only] = item.children
    if (item.children.length === 1 && only && withoutTrailingSlash(only.path) === withoutTrailingSlash(item.path)) {
      const { children: _children, ...leaf } = item
      return { ...leaf, title: only.title }
    }
    return { ...item, children: collapseSingleIndex(item.children) }
  })
}

/**
 * Sort une page de sa rubrique pour la placer en tête de la barre latérale (« Pour commencer »).
 * Seule la navigation change : la page garde son URL et son fil d'Ariane.
 */
export function promoteToTop(items: ContentNavigationItem[], path: string, icon: string): ContentNavigationItem[] {
  let promoted: ContentNavigationItem | undefined
  const without = (list: ContentNavigationItem[]): ContentNavigationItem[] => list.flatMap((item) => {
    if (!item.children && withoutTrailingSlash(item.path) === path) {
      promoted = item
      return []
    }
    return [item.children ? { ...item, children: without(item.children) } : item]
  })
  const rest = without(items)
  return promoted ? [{ ...promoted, icon }, ...rest] : items
}
