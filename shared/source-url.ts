/** Fichier d'une page sur GitHub, à partir de son `stem` Nuxt Content (préfixes d'ordre compris). */
export function sourceUrl(repositoryUrl: string, stem: string): string {
  return `${repositoryUrl}/blob/main/content/${stem}.md`
}
