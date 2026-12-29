import { rawMarkdownPath } from '#shared/search/actions'

/** Copie la version Markdown d'une page, pour la recherche et l'en-tête de page. */
export function useCopyMarkdown() {
  async function fetchMarkdown(path: string) {
    const response = await fetch(rawMarkdownPath(path))
    if (!response.ok) throw new Error(`Markdown introuvable : ${response.status}`)
    return new Blob([await response.text()], { type: 'text/plain' })
  }

  async function copyMarkdown(path: string) {
    // La promesse est passée au presse-papier dès l'appui : Safari refuse une écriture faite après l'attente.
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': fetchMarkdown(path) })])
  }

  return { copyMarkdown }
}
