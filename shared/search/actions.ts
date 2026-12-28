export type SearchAction = 'tab' | 'link' | 'markdown-link' | 'markdown-page'

type KeyPress = {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}

/** Actions du résultat sélectionné, chacune avec Ctrl ou ⌘. Sert au clavier et à l'aide affichée. */
export const SEARCH_ACTIONS: { id: SearchAction, key: string, hint: string, icon?: string, label: string }[] = [
  { id: 'tab', key: 'Enter', hint: 'Entrée', icon: 'i-tabler-corner-down-left', label: 'nouvel onglet' },
  { id: 'link', key: 'c', hint: 'C', label: 'copier le lien' },
  { id: 'markdown-link', key: 'e', hint: 'E', label: 'lien Markdown' },
  { id: 'markdown-page', key: 'd', hint: 'D', label: 'page en Markdown' }
]

export function actionFor(event: KeyPress): SearchAction | undefined {
  // AltGr se présente comme Ctrl + Alt sous Windows.
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return undefined
  return SEARCH_ACTIONS.find(action => action.key.toLowerCase() === event.key.toLowerCase())?.id
}

export function markdownLink(title: string, url: string): string {
  return `[${title.replace(/[[\]]/g, '\\$&')}](${url})`
}

/** Version Markdown d'une page, générée au build (voir nuxt.config.ts). */
export function rawMarkdownPath(path: string): string {
  return `/raw${path.replace(/#.*$/, '').replace(/\/$/, '')}.md`
}
