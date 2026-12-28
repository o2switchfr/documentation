import { useLocalStorage } from '@vueuse/core'

export type RecentPage = {
  to: string
  label: string
}

const MAX_RECENT = 5

/**
 * Pages de doc consultées récemment, gardées dans le navigateur du visiteur (localStorage) :
 * proposées à l'ouverture de la recherche.
 */
export function useRecentPages() {
  const pages = useLocalStorage<RecentPage[]>('o2-doc-recent-pages', [])

  function remember(page: RecentPage) {
    pages.value = [page, ...pages.value.filter(item => item.to !== page.to)].slice(0, MAX_RECENT)
  }

  return { pages, remember }
}
