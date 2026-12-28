// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import betterTailwindcss from 'eslint-plugin-better-tailwindcss'
import { getDefaultAttributes } from 'eslint-plugin-better-tailwindcss/api/defaults'

export default withNuxt(
  {
    // Repris tel quel de l'ancienne documentation.
    ignores: ['app/utils/cpanel-tools.ts']
  },
  betterTailwindcss.configs['correctness-error'],
  {
    settings: {
      'better-tailwindcss': {
        entryPoint: 'app/assets/css/main.css',
        attributes: [
          ...getDefaultAttributes(),
          ['^v-bind:ui$', [{ match: 'objectValues' }]]
        ]
      }
    },
    rules: {
      'better-tailwindcss/no-unknown-classes': ['error', { ignore: [
        // Classe de thème de Nuxt UI : l'en-tête et le pied de page restent sombres.
        '^dark$',
        // Sprite des icônes cPanel (app/assets/css/sprite.css, repris de cPanel).
        '^spriteicon_img$'
      ] }]
    }
  },
  {
    // La règle de nuxt-link-checker ne connaît pas les pages issues de content/ : elle signale des liens corrects.
    // Les liens sont contrôlés au build, sur le site produit (linkChecker dans nuxt.config.ts).
    rules: {
      'link-checker/valid-route': 'off',
      'link-checker/valid-sitemap-link': 'off'
    }
  }
)
