import { withTrailingSlash } from 'ufo'
import data from './cpanel-tools'

export interface CpanelTool {
  name: string
  desc: string
  icon: string
  to: string
  cat: { name: string, icon: string, to: string }
  offers: { name: string, url: string }[]
}

/** Outil cPanel par identifiant (classe du sprite) ; échoue au build si l'identifiant est inconnu, comme l'ancien composant. */
export function getCpanelTool(id: string): CpanelTool {
  // tools.ts est recopié sans types depuis l'ancien dépôt ; la forme est vérifiée par l'usage ci-dessous.
  const tools = data.cpanelTool as unknown as Record<string, CpanelTool>
  const tool = tools[id]
  if (!tool) {
    throw new Error(`"${id}" n'est pas un outil cPanel connu. Valeurs possibles : ${Object.keys(tools).join(', ')}`)
  }
  // URL canonique avec slash final (les liens de tools.ts n'en ont pas).
  return { ...tool, to: withTrailingSlash(tool.to) }
}
