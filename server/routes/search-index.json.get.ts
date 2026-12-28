import { queryCollection, queryCollectionSearchSections } from '@nuxt/content/server'

/** Les fichiers .navigation.yml font partie de la collection (titres de dossiers) mais ne sont pas des pages. */
const isNavigationFile = (path: string) => path.endsWith('/.navigation')

/**
 * Index de la recherche, prérendu au build : sections des pages (titre, contenu) et métadonnées
 * (description, mots-clés, étiquettes) que les sections ne portent pas.
 */
export default defineEventHandler(async (event) => {
  const [sections, pages] = await Promise.all([
    queryCollectionSearchSections(event, 'docs'),
    queryCollection(event, 'docs').where('extension', '=', 'md').select('path', 'title', 'description', 'keywords', 'tags').all()
  ])
  return {
    sections: sections.filter(section => !isNavigationFile(section.id.split('#')[0] ?? section.id)),
    pages
  }
})
