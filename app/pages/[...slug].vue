<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import type { BreadcrumbItem } from '@nuxt/ui'
import { findPageBreadcrumb, findPageSiblings } from '@nuxt/content/utils'
import { withoutTrailingSlash, withTrailingSlash } from 'ufo'
import { sourceUrl } from '#shared/source-url'
import { getCpanelTool } from '~/utils/cpanel-tool'

const route = useRoute()
const { toc, github, support } = useAppConfig()
const navigation = inject<Ref<ContentNavigationItem[]>>('navigation')
const linkedNavigation = inject<Ref<ContentNavigationItem[]>>('linkedNavigation')
const pagePaths = inject<Ref<Set<string>>>('pagePaths')
const routePath = computed(() => withoutTrailingSlash(route.path))

const { data: page } = await useAsyncData(routePath.value, () => queryCollection('docs').path(routePath.value).first())
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page introuvable', fatal: true })
}

const { data: surround } = await useAsyncData(`${routePath.value}-surround`, async () => {
  const items = await queryCollectionItemSurroundings('docs', routePath.value, {
    fields: ['description', 'seo']
  })
  // Une page d'accueil de rubrique s'appelle « Vue d'ensemble » dans le menu : hors du menu, on donne son titre.
  return items.map(item => item && {
    ...item,
    title: item.title === 'Vue d\'ensemble' ? (item.seo as { title?: string } | undefined)?.title ?? item.title : item.title,
    path: withTrailingSlash(item.path)
  })
})

const title = page.value.seo?.title || page.value.title
const description = page.value.seo?.description || page.value.description

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Accueil', to: '/' },
  // Un dossier sans page d'index n'a pas d'URL : il reste un simple libellé.
  ...findPageBreadcrumb(navigation?.value, page.value?.path).map(link => ({
    label: link.title,
    to: pagePaths?.value.has(link.path) ? withTrailingSlash(link.path) : undefined
  }))
])

// Données structurées : fil d'Ariane et article, pour les moteurs de recherche.
useSchemaOrg([
  defineBreadcrumb({
    // Un dossier sans page n'a pas d'adresse : il n'est pas annoncé aux moteurs de recherche.
    itemListElement: breadcrumb.value.flatMap(link => link.to ? [{ name: String(link.label), item: String(link.to) }] : [])
  }),
  defineArticle({
    headline: title,
    description,
    dateModified: page.value?.updatedAt
  })
])

defineOgImage('Docs', { title, headline: breadcrumb.value.at(-1)?.label })

const updatedAt = computed(() => page.value?.updatedAt
  ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(page.value.updatedAt))
  : undefined)

// Page d'outil cPanel : son identité (pastille, catégorie, offres) va en tête de page.
const tool = computed(() => page.value?.tool ? getCpanelTool(page.value.tool) : undefined)
const toolOffers = computed(() => tool.value?.offers.map(offer => offer.name) ?? [])

// Page d'accueil d'une rubrique (/cpanel/ …) : son icône remplace le fil d'Ariane.
const section = computed(() => SECTIONS.find(item => withoutTrailingSlash(item.to) === page.value?.path))

// « Dans cette rubrique » : jusqu'à 4 pages voisines (hors la page courante et les entrées masquées).
const pageTags = computed(() => TAGS.filter(tag => page.value?.tags?.includes(tag.slug)))

// Les questions fréquentes s'en passent : le menu de gauche les liste déjà toutes.
const siblings = computed(() => page.value?.path.startsWith('/questions/')
  ? []
  : findPageSiblings(navigation?.value, page.value?.path ?? '')
      .filter(link => link.path !== page.value?.path && link.page !== false)
      .slice(0, 4)
      .map(link => ({ label: link.title, to: withTrailingSlash(link.path) })))

type TocLink = {
  id: string
  text: string
  depth: number
  children?: TocLink[]
  class?: string
}

function flattenIds(links: TocLink[]): string[] {
  return links.flatMap(link => [link.id, ...flattenIds(link.children ?? [])])
}

const tocIds = computed(() => flattenIds((page.value?.body?.toc?.links ?? []) as TocLink[]))
const { current: currentHeading } = useCurrentHeading(tocIds)

// Une seule entrée « courante » : elle porte la classe is-current, que tocUi met en forme.
function markCurrent(links: TocLink[]): TocLink[] {
  return links.map(link => ({
    ...link,
    class: link.id === currentHeading.value ? 'is-current' : undefined,
    children: link.children ? markCurrent(link.children) : undefined
  }))
}

const tocLinks = computed(() => markCurrent((page.value?.body?.toc?.links ?? []) as TocLink[]))

// La liste défile dans sa carte : l'entrée courante y reste visible (sans faire défiler la page).
watch(currentHeading, async (id) => {
  if (!id) {
    return
  }
  await nextTick()
  const links = [...document.querySelectorAll<HTMLElement>('a[data-slot="link"]')]
  for (const link of links.filter(item => item.getAttribute('href') === `#${id}`)) {
    const box = link.closest<HTMLElement>('[data-slot="content"]')
    if (!box || box.offsetParent === null) {
      continue
    }
    const linkRect = link.getBoundingClientRect()
    const boxRect = box.getBoundingClientRect()
    if (linkRect.top < boxRect.top) {
      box.scrollTop -= boxRect.top - linkRect.top + 8
    } else if (linkRect.bottom > boxRect.bottom) {
      box.scrollTop += linkRect.bottom - boxRect.bottom + 8
    }
  }
})

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

// Trois colonnes : navigation et sommaire de largeur fixe, le texte prend tout le reste du gabarit (100 rem).
// Sur lg, la colonne centrale devient transparente (`contents`) : l'en-tête et le corps sont deux cellules de la
// grille. La navigation et le sommaire couvrent les deux rangées ; l'en-tête a la même largeur que le corps. Seuls les espaces entre colonnes sont définis (gap-x) : l'en-tête et le corps se touchent.
/** Largeur commune à l'en-tête et au corps de l'article, centrés entre le menu et la colonne de droite. */
const articleClass = 'w-full min-w-0 lg:col-start-2 lg:justify-self-center lg:px-2 xl:px-4 2xl:max-w-5xl'

const hasToc = computed(() => !!page.value?.body?.toc?.links?.length && !page.value.hideToc)
// Même grille sur toutes les pages : sans sommaire, la colonne de droite accueille les pages voisines.
const pageUi = {
  // La première rangée épouse l'en-tête, même quand le sommaire est plus haut que l'article.
  root: 'lg:grid-rows-[auto_1fr] lg:grid-cols-[16rem_minmax(0,1fr)_13rem] lg:gap-x-6 lg:gap-y-0 xl:grid-cols-[19rem_minmax(0,1fr)_16rem] xl:gap-x-10 2xl:grid-cols-[21rem_minmax(0,1fr)_20rem] 2xl:gap-x-12',
  left: 'lg:col-span-1 lg:row-span-2 lg:row-start-1',
  center: 'w-full min-w-0 lg:contents',
  right: 'lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1'
}

// Sommaire du blog : carte beige arrondie, puces rondes, entrée courante sur une pastille.
// Nuxt UI marque « actifs » tous les titres visibles (text-highlighted avec color="neutral") : on les remet en
// gris, seule l'entrée is-current (calculée par useCurrentHeading) se détache. La graisse ne change pas, et la
// pastille arrive en fondu : le passage d'une section à l'autre reste calme.
const tocUi = {
  container: 'lg:rounded-[18px] lg:bg-muted lg:px-4 lg:pt-4 lg:pb-3 lg:my-8',
  trigger: 'items-start',
  title: 'text-sm font-semibold text-highlighted',
  content: 'lg:mt-3',
  list: 'grid gap-0.5',
  listWithChildren: 'ms-3 mt-0.5 grid gap-0.5',
  link: [
    'py-1.5 ps-[22px] pe-2.5 rounded-[10px] text-sm/5 font-normal transition-colors duration-300',
    'before:absolute before:start-2.5 before:top-[13.5px] before:size-[5px] before:rounded-full before:bg-navy-800/25 dark:before:bg-white/25',
    'before:transition-[scale,background-color] before:duration-300',
    '[&.text-highlighted:not(.is-current)]:text-muted!',
    '[&.is-current]:bg-white [&.is-current]:text-highlighted! dark:[&.is-current]:bg-navy-800',
    '[&.is-current]:before:scale-[1.4] [&.is-current]:before:bg-primary'
  ].join(' ')
}

// Mémorise la page pour les « Consultées récemment » de la recherche (côté navigateur uniquement).
const { remember } = useRecentPages()
onMounted(() => {
  const nav = page.value?.navigation
  const label = (typeof nav === 'object' && nav?.title) || page.value?.title
  if (page.value && label) remember({ to: withTrailingSlash(page.value.path), label })
})

const helpLinks = [{
  icon: 'i-tabler-headset',
  label: 'Support o2switch',
  to: support.url,
  target: '_blank'
}, {
  icon: 'i-simple-icons-github',
  label: 'Corriger cette page',
  to: sourceUrl(github.url, page.value.stem),
  target: '_blank'
}]
</script>

<template>
  <div v-if="page">
    <UContainer class="pb-6 lg:pb-8">
      <UPage :ui="pageUi">
        <template #left>
          <UPageAside>
            <DocsNav :items="linkedNavigation ?? []" />
          </UPageAside>
        </template>

        <PageHero
          class="doc-enter"
          :class="[articleClass, 'lg:row-start-1']"
          :title="page.title"
          :description="page.description"
          :breadcrumb="breadcrumb"
          :section="section"
          :tool="tool"
          :tool-offers="toolOffers"
          :updated-at="updatedAt"
          :reading-time="page.readingTime"
          :steps="page.steps"
          :is-question="page.path.startsWith('/questions/')"
          :is-guide="page.path.startsWith('/guides/')"
        />

        <UPageBody
          :class="['prose-o2 doc-enter lg:row-start-2', articleClass]"
          data-article
        >
          <ContentRenderer
            v-if="page"
            :value="page"
          />

          <div
            v-if="pageTags.length"
            class="mt-12 flex flex-wrap items-center gap-1.5"
          >
            <span class="me-1.5 text-sm font-semibold text-highlighted">Thèmes</span>
            <NuxtLink
              v-for="tag in pageTags"
              :key="tag.slug"
              :to="`/tags/${tag.slug}/`"
              class="group"
            >
              <UBadge
                :label="tag.label"
                color="neutral"
                variant="soft"
                class="rounded-full px-2.5 group-hover:text-primary"
              />
            </NuxtLink>
          </div>

          <div class="flex justify-end border-t border-default pt-6">
            <div class="flex flex-wrap gap-1 sm:-me-3.5">
              <UButton
                v-for="link in helpLinks"
                :key="link.label"
                v-bind="link"
                color="neutral"
                variant="ghost"
                size="sm"
              />
            </div>
          </div>

          <div
            v-if="siblings.length"
            class="rounded-xl bg-elevated/50 p-5"
            :class="!hasToc && 'lg:hidden'"
          >
            <p class="mb-2 text-sm font-semibold text-highlighted">
              Dans cette rubrique
            </p>
            <ul class="grid gap-x-6 gap-y-1 sm:grid-cols-2">
              <li
                v-for="link in siblings"
                :key="link.to"
              >
                <NuxtLink
                  :to="link.to"
                  class="text-sm text-toned transition-colors hover:text-primary"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>

          <UContentSurround
            :surround="surround"
            prev-icon="i-tabler-arrow-left"
            next-icon="i-tabler-arrow-right"
            class="mt-4"
          />
        </UPageBody>

        <template #right>
          <UContentToc
            v-if="hasToc"
            :title="toc?.title"
            :links="tocLinks"
            color="neutral"
            :ui="tocUi"
          >
            <template #link="{ link }">
              <span class="min-w-0 text-pretty">{{ link.text }}</span>
            </template>

            <template #bottom>
              <UButton
                label="Retour en haut"
                icon="i-tabler-arrow-up"
                color="neutral"
                variant="ghost"
                size="sm"
                class="mt-3 hidden w-full justify-start rounded-[10px] px-2.5 hover:bg-white lg:inline-flex dark:hover:bg-navy-800"
                @click="scrollToTop"
              />
            </template>
          </UContentToc>

          <div
            v-else
            class="hidden lg:block"
          >
            <nav
              v-if="siblings.length"
              aria-label="Dans cette rubrique"
              class="sticky top-[calc(var(--ui-header-height)+2rem)] mt-8 rounded-[18px] bg-muted p-4"
            >
              <p class="mb-2 text-sm font-semibold text-highlighted">
                Dans cette rubrique
              </p>
              <ul class="grid gap-0.5">
                <li
                  v-for="link in siblings"
                  :key="link.to"
                >
                  <NuxtLink
                    :to="link.to"
                    class="block py-1.5 text-sm/5 text-muted transition-colors hover:text-primary"
                  >
                    {{ link.label }}
                  </NuxtLink>
                </li>
              </ul>
            </nav>
          </div>
        </template>
      </UPage>
    </UContainer>
  </div>
</template>
