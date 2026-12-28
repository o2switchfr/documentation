// https://nuxt.com/docs/api/configuration/nuxt-config
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { TAGS } from './app/utils/tags'
import { LLMS_GUIDE } from './shared/llms-guide'

/** URLs de toutes les pages du contenu (préfixes numériques retirés), avec le slash final canonique. */
function contentRoutes(dir = join(import.meta.dirname, 'content'), base = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const name = entry.name.replace(/^\d+\./, '')
    if (entry.isDirectory()) return contentRoutes(join(dir, entry.name), `${base}/${name}`)
    if (!entry.name.endsWith('.md')) return []
    return [name === 'index.md' ? `${base}/` : `${base}/${name.slice(0, -3)}/`]
  })
}

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/content',
    'nuxt-og-image',
    'nuxt-schema-org',
    'nuxt-link-checker',
    'nuxt-llms'
  ],

  devtools: {
    enabled: true
  },

  app: {
    // Pas de fondu de page entière : il faisait clignoter le menu (voir .doc-enter dans main.css).
    pageTransition: false
  },

  css: ['~/assets/css/main.css', '~/assets/css/sprite.css'],

  site: {
    url: 'https://faq.o2switch.fr',
    name: 'Documentation o2switch',
    defaultLocale: 'fr',
    trailingSlash: true
  },

  content: {
    build: {
      markdown: {
        toc: {
          depth: 3,
          searchDepth: 1
        },
        highlight: {
          // Proches des thèmes Prism de l'ancienne documentation (github en clair, palenight en sombre).
          // Nuxt UI déclare aussi une clé « light » (material-theme-lighter, trop pâle sur fond beige) : c'est elle
          // qui s'applique en mode clair, il faut donc la surcharger autant que « default ».
          theme: {
            light: 'github-light',
            default: 'github-light',
            dark: 'material-theme-palenight'
          },
          langs: ['php', 'apache', 'javascript', 'html', 'css', 'ruby', 'http', 'bash', 'shell', 'json', 'csv', 'yaml', 'ini', 'sql', 'python', 'nginx', 'xml', 'scala']
        }
      }
    },
    experimental: {
      sqliteConnector: 'native'
    }
  },

  experimental: {
    asyncContext: true
  },

  compatibilityDate: '2026-06-30',

  nitro: {
    prerender: {
      routes: ['/', '/search-index.json', '/sitemap.xml'],
      crawlLinks: true,
      autoSubfolderIndex: true,
      // /page et /page/ s'écrivent dans le même page/index.html : la redirection de /page écraserait la vraie page.
      ignore: [(route: string) => !route.endsWith('/') && !/\.\w+$/.test(route.split('?')[0] ?? route)]
    }
  },

  hooks: {
    // Filet de sécurité : chaque page est prérendue, même si aucun lien n'y mène.
    'prerender:routes'({ routes }) {
      routes.add('/tags/')
      for (const tag of TAGS) routes.add(`/tags/${tag.slug}/`)
      for (const route of contentRoutes()) {
        routes.add(route)
        // Version Markdown brute pointée par llms.txt (route fournie par @nuxt/content).
        routes.add(`/raw${route.replace(/\/$/, '')}.md`)
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  image: {
    quality: 80
  },

  // Rapport écrit au build (.output/nuxt-link-checker-report.md). Sans appel réseau : les liens externes restent
  // contrôlés par `npm run check:links`.
  linkChecker: {
    failOnError: false,
    fetchRemoteUrls: false,
    report: { markdown: true }
  },

  llms: {
    domain: 'https://faq.o2switch.fr',
    title: 'Documentation o2switch',
    description: 'Documentation de l\'hébergeur web o2switch : outils cPanel, noms de domaine, emails et espace client.',
    full: {
      title: 'Documentation o2switch - version complète',
      description: 'L\'intégralité de la documentation de l\'hébergeur web o2switch.'
    },
    sections: [
      ...LLMS_GUIDE,
      { title: 'Hébergement web', contentCollection: 'docs', contentFilters: [{ field: 'path', operator: 'LIKE', value: '/cpanel%' }] },
      { title: 'Nom de domaine', contentCollection: 'docs', contentFilters: [{ field: 'path', operator: 'LIKE', value: '/nom-de-domaine%' }] },
      { title: 'Gestion administrative', contentCollection: 'docs', contentFilters: [{ field: 'path', operator: 'LIKE', value: '/espace-client%' }] },
      { title: 'Guides', contentCollection: 'docs', contentFilters: [{ field: 'path', operator: 'LIKE', value: '/guides%' }] },
      { title: 'Questions fréquentes', contentCollection: 'docs', contentFilters: [{ field: 'path', operator: 'LIKE', value: '/questions%' }] }
    ]
  },

  ogImage: {
    zeroRuntime: true
  },

  schemaOrg: {
    identity: {
      type: 'Organization',
      name: 'o2switch',
      url: 'https://www.o2switch.fr/',
      logo: '/brand/o2switch-logo-light-bg.svg'
    }
  }
})
