import { getCpanelTool } from '../../app/utils/cpanel-tool'
import { cleanMarkdown, cleanRawMarkdown } from '#shared/llms-clean'
import { llmsGuideMarkdown } from '#shared/llms-guide'

const site = 'https://faq.o2switch.fr'

function tool(id: string) {
  const found = getCpanelTool(id)
  return { name: found.name, url: `${site}${found.to}` }
}

/**
 * llms.txt reçoit les consignes par nuxt.config.ts ; la version complète ne reprend que les pages, d'où ce crochet.
 * Il en retire aussi la syntaxe des composants, tout comme des fichiers /raw/*.md.
 */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('beforeResponse', (event, response) => {
    if (event.path.startsWith('/raw/') && typeof response.body === 'string') {
      response.body = cleanRawMarkdown(response.body, tool, site)
    }
  })

  nitro.hooks.hook('llms:generate:full', (_event, _options, contents) => {
    contents.forEach((content, index) => {
      contents[index] = cleanMarkdown(content, tool)
    })
    contents.unshift(llmsGuideMarkdown())
  })
})
