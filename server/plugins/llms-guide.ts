import { getCpanelTool } from '../../app/utils/cpanel-tool'
import { cleanMarkdown } from '#shared/llms-clean'
import { llmsGuideMarkdown } from '#shared/llms-guide'

const site = 'https://faq.o2switch.fr'

function tool(id: string) {
  const found = getCpanelTool(id)
  return { name: found.name, url: `${site}${found.to}` }
}

/**
 * llms.txt reçoit les consignes par nuxt.config.ts ; la version complète ne reprend que les pages, d'où ce crochet.
 * Il en retire aussi la syntaxe des composants.
 */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('llms:generate:full', (_event, _options, contents) => {
    contents.forEach((content, index) => {
      contents[index] = cleanMarkdown(content, tool)
    })
    contents.unshift(llmsGuideMarkdown())
  })
})
