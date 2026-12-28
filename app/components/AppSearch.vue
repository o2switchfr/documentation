<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import type { CommandPaletteGroup, CommandPaletteItem } from '@nuxt/ui'
import { refDebounced, useEventListener } from '@vueuse/core'
import type { SearchAction } from '#shared/search/actions'
import { SEARCH_ACTIONS, actionFor, markdownLink } from '#shared/search/actions'
import { groupResults } from '#shared/search/list'
import { suggestions } from '#shared/search/suggestions'

const props = defineProps<{
  navigation?: ContentNavigationItem[] | null
}>()

const { support } = useAppConfig()
const supportUrl = support.url

const { searchRows, status } = useDocsSearch()

const searchTerm = ref('')

/** Fil d'Ariane de chaque page (titres des dossiers parents) ; une page de premier niveau est sa propre rubrique. */
const trails = computed(() => {
  const map = new Map<string, string[]>()
  const visit = (items: ContentNavigationItem[], parents: string[]) => {
    for (const item of items) {
      map.set(item.path, parents.length ? parents : [item.title])
      if (item.children) visit(item.children, [...parents, item.title])
    }
  }
  visit(props.navigation ?? [], [])
  return map
})

// Résultats groupés par rubrique, calculés ici : UContentSearch les mettrait tous dans un seul groupe.
const debouncedTerm = refDebounced(searchTerm, 100)
const resultGroups = shallowRef<CommandPaletteGroup[]>([])
watch(debouncedTerm, async (term) => {
  if (!term.trim()) {
    resultGroups.value = []
    return
  }
  const rows = await searchRows(term)
  if (term !== debouncedTerm.value) return
  const tokens = [...new Set(rows.flatMap(row => row.tokens))]
  resultGroups.value = groupResults(rows, page => trails.value.get(page) ?? []).map(group => ({
    id: `results-${group.label}`,
    label: group.label,
    ignoreFilter: true,
    items: group.items.map(item => ({
      label: item.title,
      labelHtml: highlightTerms(item.isSection ? `Section « ${item.title} »` : item.title, tokens),
      suffix: item.path,
      excerptHtml: highlightTerms(item.excerpt, tokens),
      to: item.to,
      icon: item.isSection ? 'i-tabler-hash' : 'i-tabler-file'
    }))
  }))
})

/** Suggestions proposées quand une recherche ne donne rien. */
const SUGGESTIONS = ['wordpress', 'certificat SSL', 'cron', 'DNS', 'messagerie']

const onlyWhenEmpty = (term: string, items: CommandPaletteItem[]) => (term ? [] : items)

const { pages: recentPages } = useRecentPages()

const suggested = computed(() => suggestions(recentPages.value, POPULAR_PAGES))

const groups = computed<CommandPaletteGroup[]>(() => [...resultGroups.value, {
  id: 'recent',
  label: 'Consultées récemment',
  items: suggested.value.recent.map(page => ({ label: page.label, to: page.to, icon: 'i-tabler-history' })),
  postFilter: onlyWhenEmpty
}, {
  id: 'popular',
  label: 'Pages utiles',
  items: suggested.value.popular.map(page => ({ label: page.label, to: page.to, icon: 'i-tabler-file' })),
  postFilter: onlyWhenEmpty
}, {
  id: 'sections',
  label: 'Rubriques',
  items: SECTIONS.map(section => ({ label: section.title, to: section.to, icon: section.icon })),
  postFilter: onlyWhenEmpty
}].filter(group => group.items?.length))

// Ctrl ou ⌘ maintenu affiche les actions du résultat sélectionné (shared/search/actions.ts).
const { open } = useContentSearch()
const { macOS } = useKbd()
const modifier = computed(() => macOS.value ? '⌘' : 'Ctrl')
const actionsShown = ref(false)
const toast = useToast()
const { copyMarkdown } = useCopyMarkdown()

function highlightedPath() {
  const item = document.querySelector('[role="dialog"] [data-highlighted]')
  const link = item?.closest('a') ?? item?.querySelector('a')
  return link?.getAttribute('href') ?? undefined
}

function titleOf(path: string) {
  const items = groups.value.flatMap(group => group.items ?? [])
  const found = items.find(item => typeof item.to === 'string' && decodeURI(item.to) === decodeURI(path))
  return found?.label ?? path
}

async function runAction(action: SearchAction, path: string) {
  const url = new URL(path, window.location.origin).href
  if (action === 'tab') {
    window.open(url, '_blank', 'noopener')
    return
  }

  try {
    if (action === 'markdown-page') {
      await copyMarkdown(path)
    } else {
      await navigator.clipboard.writeText(action === 'link' ? url : markdownLink(titleOf(path), url))
    }
    toast.add({ id: 'search-copy', title: action === 'markdown-page' ? 'Page copiée' : 'Lien copié', icon: 'i-tabler-check' })
  } catch {
    // Presse-papier refusé ou version Markdown indisponible.
    toast.add({ id: 'search-copy', title: 'Copie impossible', icon: 'i-tabler-circle-x' })
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value) return
  if (event.key === 'Control' || event.key === 'Meta') {
    actionsShown.value = true
    return
  }
  const action = actionFor(event)
  const path = action && highlightedPath()
  if (!action || !path) return
  // Du texte sélectionné dans le champ : la copie normale garde la priorité.
  const field = event.target
  if (action === 'link' && field instanceof HTMLInputElement && field.selectionStart !== field.selectionEnd) return
  // La liste ne doit pas traiter aussi la touche (Entrée ouvrirait la page ici).
  event.preventDefault()
  event.stopPropagation()
  runAction(action, path)
}

function hideActions() {
  actionsShown.value = false
}

if (import.meta.client) {
  useEventListener(document, 'keydown', onKeydown, { capture: true })
  useEventListener(document, 'keyup', (event: KeyboardEvent) => {
    if (event.key === 'Control' || event.key === 'Meta') hideActions()
  }, { capture: true })
  useEventListener(window, 'blur', hideActions)
  watch(open, hideActions)
}
</script>

<template>
  <LazyUContentSearch
    v-model:search-term="searchTerm"
    :loading="status === 'loading'"
    :groups="groups"
    :color-mode="false"
    :input="{ ui: { leadingIcon: 'text-primary' } }"
    :close="{ color: 'neutral', variant: 'ghost', size: 'sm' }"
    placeholder="Rechercher dans la doc…"
  >
    <template #item-trailing>
      <span
        v-if="actionsShown"
        class="hidden items-center gap-1 group-data-highlighted:flex"
      >
        <UKbd
          v-for="action in SEARCH_ACTIONS"
          :key="action.id"
          variant="soft"
        >
          <UIcon
            v-if="action.icon"
            :name="action.icon"
            :aria-label="action.hint"
            class="size-3.5"
          />
          <template v-else>
            {{ action.hint }}
          </template>
        </UKbd>
      </span>
      <UIcon
        v-else
        name="i-tabler-corner-down-left"
        class="hidden size-4 text-primary group-data-highlighted:block"
      />
    </template>

    <template #item-label="{ item, ui }">
      <span :class="ui.itemLabel()">
        <!-- labelHtml : titre échappé puis surligné (highlightTerms) -->
        <!-- eslint-disable vue/no-v-html -->
        <span
          :class="ui.itemLabelBase()"
          v-html="item.labelHtml || item.label"
        />
        <!-- eslint-enable vue/no-v-html -->
        <!-- Deuxième ligne : la suite du chemin, la page pour une section, ou la description d'une rubrique. -->
        <span
          v-if="item.suffix"
          :class="ui.itemLabelPrefix()"
        >{{ item.suffix }}</span>
        <!-- eslint-disable vue/no-v-html -->
        <span
          v-if="item.excerptHtml"
          :class="ui.itemLabelSuffix()"
          v-html="item.excerptHtml"
        />
        <!-- eslint-enable vue/no-v-html -->
      </span>
    </template>

    <template #empty="{ searchTerm: term }">
      <!-- Index pas encore chargé : squelette des résultats plutôt qu'un faux « aucun résultat ». -->
      <div
        v-if="status === 'loading'"
        class="flex flex-col gap-2 px-2 text-start"
      >
        <div
          v-for="index in 4"
          :key="index"
          class="space-y-2 rounded-lg bg-white p-3 dark:bg-elevated/40"
        >
          <USkeleton class="h-4 w-1/2" />
          <USkeleton class="h-3 w-1/3" />
        </div>
      </div>
      <div
        v-else
        class="flex flex-col items-center gap-3 px-6"
      >
        <img
          src="/img/illustration/librarian-tiger.svg"
          alt=""
          width="96"
          height="96"
          class="size-24 opacity-90"
        >
        <p class="text-base font-semibold text-highlighted">
          Rien trouvé pour « {{ term }} »
        </p>
        <p class="text-muted">
          Le tigre a fouillé toute la bibliothèque. Essayez plutôt :
        </p>
        <div class="flex flex-wrap justify-center gap-2">
          <UButton
            v-for="suggestion in SUGGESTIONS"
            :key="suggestion"
            :label="suggestion"
            color="neutral"
            variant="soft"
            size="sm"
            @click="searchTerm = suggestion"
          />
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex items-center justify-between gap-4 text-xs text-muted">
        <div
          v-if="actionsShown"
          class="flex flex-wrap items-center gap-x-4 gap-y-1"
        >
          <UKbd variant="soft">
            {{ modifier }}
          </UKbd>
          <span
            v-for="action in SEARCH_ACTIONS"
            :key="action.id"
            class="flex items-center gap-1.5"
          >
            <UKbd variant="soft">
              <UIcon
                v-if="action.icon"
                :name="action.icon"
                :aria-label="action.hint"
                class="size-3.5"
              />
              <template v-else>
                {{ action.hint }}
              </template>
            </UKbd>
            {{ action.label }}
          </span>
        </div>
        <div
          v-else
          class="flex items-center gap-4"
        >
          <span class="flex items-center gap-1.5">
            <UKbd variant="soft">
              <UIcon
                name="i-tabler-arrow-up"
                class="size-3.5"
              />
            </UKbd>
            <UKbd variant="soft">
              <UIcon
                name="i-tabler-arrow-down"
                class="size-3.5"
              />
            </UKbd>
            naviguer
          </span>
          <span class="flex items-center gap-1.5">
            <UKbd variant="soft">
              <UIcon
                name="i-tabler-corner-down-left"
                class="size-3.5"
              />
            </UKbd>
            ouvrir
          </span>
          <span class="hidden items-center gap-1.5 sm:flex">
            <UKbd variant="soft">
              {{ modifier }}
            </UKbd>
            actions
          </span>
          <span class="hidden items-center gap-1.5 sm:flex">
            <UKbd variant="soft">
              Échap
            </UKbd>
            fermer
          </span>
        </div>
        <ULink
          v-if="!actionsShown"
          :to="supportUrl"
          target="_blank"
          class="flex items-center gap-1.5 font-medium text-toned hover:text-primary"
        >
          <span class="hidden sm:inline">Pas trouvé ?</span>
          <span class="text-primary">Le support répond</span>
        </ULink>
      </div>
    </template>
  </LazyUContentSearch>
</template>
