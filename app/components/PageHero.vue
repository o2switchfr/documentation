<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import type { CpanelTool } from '~/utils/cpanel-tool'
import type { Section } from '~/utils/sections'

type PageHeroProps = {
  title: string
  description?: string
  breadcrumb: BreadcrumbItem[]
  /** Page d'accueil d'une rubrique : son icône remplace le fil d'Ariane. */
  section?: Section
  /** Page d'outil cPanel : pictogramme, catégorie et offres. */
  tool?: CpanelTool
  toolOffers: string[]
  updatedAt?: string
  readingTime?: number
  /** Nombre d'étapes d'un tutoriel. */
  steps?: number
  /** Question fréquente : la description est la réponse courte. */
  isQuestion?: boolean
  /** Page de la rubrique Guides. */
  isGuide?: boolean
}

const props = defineProps<PageHeroProps>()

const kind = computed(() => {
  if (props.tool) {
    return `Outil cPanel · ${props.tool.cat.name}`
  }
  if (props.isQuestion) {
    return 'Question fréquente'
  }
  if (props.isGuide) {
    return props.steps ? `Guide · ${props.steps} étapes` : 'Guide'
  }
  return undefined
})

const meta = computed(() => [
  kind.value,
  props.updatedAt ? `Mis à jour le ${props.updatedAt}` : undefined,
  props.readingTime ? `${props.readingTime} min de lecture` : undefined
].filter(Boolean))

// Retour directement sur le bouton plutôt qu'un toast.
const copied = ref(false)

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    // Presse-papier refusé (page non active, contexte non sécurisé) : le bouton reste inchangé.
  }
}

const route = useRoute()
const { copyMarkdown } = useCopyMarkdown()
const markdownCopied = ref(false)

async function copyPage() {
  try {
    await copyMarkdown(route.path)
    markdownCopied.value = true
    setTimeout(() => (markdownCopied.value = false), 2000)
  } catch {
    // Presse-papier refusé ou version Markdown indisponible : le bouton reste inchangé.
  }
}
</script>

<template>
  <!-- Placé dans la colonne centrale : menu et sommaire démarrent à la hauteur du fil d'Ariane. -->
  <header class="pt-6 pb-2">
    <div>
      <span
        v-if="section"
        class="flex items-center gap-2 text-sm font-medium text-primary"
      >
        <UIcon
          :name="section.icon"
          class="size-5"
        />
        {{ section.title }}
      </span>
      <UBreadcrumb
        v-else
        :items="breadcrumb"
        :ui="{ list: 'max-sm:[&>li:not(:last-child)]:hidden', link: 'text-sm font-normal', separatorIcon: 'size-3.5' }"
      />

      <!-- Pictogramme et titre côte à côte dès `sm`, empilés sur mobile pour laisser la largeur au titre. -->
      <div class="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <span
          v-if="tool"
          class="cpanel-tile flex size-12 shrink-0 items-center justify-center rounded-xl bg-paper-3 p-2 ring-1 ring-black/5 sm:size-14"
        >
          <CpanelIcon
            :tool="tool.icon"
            :title="tool.name"
          />
        </span>

        <h1 class="text-4xl/[1.06] font-bold tracking-[-0.035em] text-pretty text-highlighted sm:text-[2.75rem]/[1.06]">
          {{ title }}
        </h1>
      </div>

      <p
        v-if="description"
        class="mt-4 max-w-5xl text-lg/8 text-muted"
      >
        {{ description }}
      </p>

      <!-- Informations de la page, puis le lien à copier : toujours au même endroit, avec ou sans sommaire. -->
      <div
        v-if="meta.length"
        class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-dimmed sm:gap-x-2"
      >
        <template
          v-for="(item, index) in meta"
          :key="item"
        >
          <span
            v-if="index > 0"
            aria-hidden="true"
            class="max-sm:hidden"
          >·</span>
          <span :class="index === 0 && kind ? 'font-medium text-toned' : ''">{{ item }}</span>
        </template>
        <UButton
          :label="copied ? 'Lien copié' : 'Copier le lien'"
          :icon="copied ? 'i-tabler-check' : 'i-tabler-link'"
          :class="['ms-1 max-sm:hidden', copied && 'text-success']"
          color="neutral"
          variant="ghost"
          size="sm"
          @click="copyLink"
        />
        <UButton
          :label="markdownCopied ? 'Page copiée' : 'Copier en .md'"
          :icon="markdownCopied ? 'i-tabler-check' : 'i-tabler-markdown'"
          :class="['-ms-2 max-sm:hidden', markdownCopied && 'text-success']"
          color="neutral"
          variant="ghost"
          size="sm"
          @click="copyPage"
        />
      </div>

      <!-- Offres qui incluent l'outil : sur leur propre ligne, alignées sur le texte, pour ne pas couper celle de la date. -->
      <ul
        v-if="toolOffers.length"
        aria-label="Offres incluant cet outil"
        class="mt-3 flex flex-wrap gap-1.5"
      >
        <li
          v-for="offer in toolOffers"
          :key="offer"
          class="rounded-md bg-elevated px-2.5 py-1 text-xs font-semibold text-toned"
        >
          {{ offer }}
        </li>
      </ul>
    </div>
  </header>
</template>
