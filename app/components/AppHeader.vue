<script setup lang="ts">
import type { ContentNavigationItem } from '@nuxt/content'
import { useWindowScroll } from '@vueuse/core'

const navigation = inject<Ref<ContentNavigationItem[]>>('linkedNavigation')
const { github, support } = useAppConfig()

// Sur l'accueil, le champ de recherche du bandeau remplace celui de l'en-tête.
const route = useRoute()
const isHome = computed(() => route.path === '/')

// Sans bordure en haut de page : l'en-tête se pose sur le fond ; un filet apparaît une fois la page défilée.
const { y } = useWindowScroll()
const scrolled = computed(() => y.value > 8)
</script>

<template>
  <!-- En-tête discret, posé sur le fond de la page (clair ou sombre selon le thème) ; les bandeaux bleu nuit en dessous ressortent comme des cartes. -->
  <UHeader
    to="/"
    class="transition-colors duration-200"
    :class="scrolled ? 'border-default bg-default/70 backdrop-blur-xl' : 'border-transparent bg-transparent backdrop-blur-none'"
    :ui="{ center: 'flex-1 justify-center', right: 'gap-1' }"
  >
    <template #title>
      <!-- Les points du logo dépassent au-dessus des lettres : remontée de 4 px, ce sont les lettres qui sont centrées. -->
      <span class="relative -top-1 flex items-baseline gap-3">
        <img
          src="/brand/o2switch-logo-light-bg.svg"
          alt="o2switch"
          width="104"
          height="24"
          class="h-6 w-auto shrink-0 dark:hidden"
        >
        <img
          src="/brand/o2switch-logo-dark-bg.svg"
          alt=""
          width="104"
          height="24"
          class="hidden h-6 w-auto shrink-0 dark:block"
        >
        <span class="relative -top-px hidden text-base leading-none font-semibold text-toned sm:inline">Documentation</span>
      </span>
    </template>

    <UContentSearchButton
      v-if="!isHome"
      data-search-trigger
      :collapsed="false"
      label="Rechercher dans la documentation"
      variant="soft"
      class="w-full max-w-md rounded-md"
    >
      <template #trailing>
        <SearchShortcut />
      </template>
    </UContentSearchButton>

    <template #right>
      <UContentSearchButton
        data-search-trigger
        variant="ghost"
        class="lg:hidden"
      />

      <UColorModeButton
        color="neutral"
        variant="ghost"
      />

      <UButton
        :to="github.url"
        target="_blank"
        icon="i-simple-icons-github"
        color="neutral"
        variant="ghost"
        aria-label="Code source sur GitHub"
      />

      <UButton
        :to="support.url"
        target="_blank"
        label="Support"
        trailing-icon="i-tabler-arrow-up-right"
        size="md"
        class="ms-2 hidden sm:inline-flex"
      />
    </template>

    <template #body>
      <DocsNav :items="navigation ?? []" />
    </template>
  </UHeader>
</template>
