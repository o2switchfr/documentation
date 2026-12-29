/**
 * Règles de qualité du contenu, sous forme de fonctions pures (testées dans checks.test.mjs).
 * tests/content.test.mjs les applique à toutes les pages de content/.
 */

const DESCRIPTION_MIN = 50
const DESCRIPTION_MAX = 160

/** Problème de la description d'une page (balise meta description), ou undefined si elle est correcte. */
export function descriptionIssue(description) {
  const text = description?.trim()
  if (!text) return 'description absente'
  if (text.length < DESCRIPTION_MIN) return `description trop courte (${text.length} caractères, minimum ${DESCRIPTION_MIN})`
  if (text.length > DESCRIPTION_MAX) return `description trop longue (${text.length} caractères, maximum ${DESCRIPTION_MAX})`
  return undefined
}

/** Sources des images sans texte alternatif : composants ::doc-image sans alt, images Markdown ![](…) vides. */
export function imagesWithoutAlt(body) {
  const missing = []
  for (const block of body.matchAll(/::doc-image\n\s*---\n([\s\S]*?)\n\s*---/g)) {
    const src = block[1].match(/src: "([^"]+)"/)?.[1]
    const alt = block[1].match(/alt: "([^"]*)"/)?.[1]
    if (src && !alt?.trim()) missing.push(src)
  }
  for (const image of body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)/g)) {
    if (!image[1].trim()) missing.push(image[2])
  }
  return missing
}

/** Titres portés par plusieurs pages : [titre, [chemins]]. */
export function duplicateTitles(pages) {
  const byTitle = Map.groupBy(pages, page => page.title.trim().toLowerCase())
  return [...byTitle.values()]
    .filter(group => group.length > 1)
    .map(group => [group[0].title, group.map(page => page.path)])
}

/** Chemins internes cités par une page (liens Markdown et props to=), sans ancre ni slash final. */
export function internalLinks(body) {
  const links = [...body.matchAll(/\]\((\/[^)\s#?]*)|\bto="(\/[^"#?]*)"/g)].map(m => m[1] ?? m[2])
  return links.map(link => link.replace(/\/$/, '') || '/')
}

/** Pages ni dans la navigation ni citées par une autre page. */
export function orphanPages(pages) {
  const linked = new Set(pages.flatMap(page => page.links.filter(link => link !== page.path)))
  return pages.filter(page => !page.inNavigation && !linked.has(page.path)).map(page => page.path)
}
