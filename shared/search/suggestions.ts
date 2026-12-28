type Page = {
  to: string
  label: string
}

const MAX_RECENT = 3
const MAX_POPULAR = 4
/** Libellé de la page d'index dans la barre latérale : hors contexte, il ne dit pas de quelle page il s'agit. */
const OPAQUE_LABEL = 'Vue d\'ensemble'

/** Pages proposées avant toute saisie : listes courtes, sans doublon d'une liste à l'autre. */
export function suggestions(recent: Page[], popular: Page[]): { recent: Page[], popular: Page[] } {
  const shown = recent.filter(page => page.label !== OPAQUE_LABEL).slice(0, MAX_RECENT)
  const seen = new Set(shown.map(page => page.to))
  return {
    recent: shown,
    popular: popular.filter(page => !seen.has(page.to)).slice(0, MAX_POPULAR)
  }
}
