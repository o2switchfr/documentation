<script setup lang="ts">
import { fr } from '@nuxt/ui/locale'

const { seo } = useAppConfig()

const { data: navigation } = await useAsyncData('navigation', () => queryCollectionNavigation('docs'))

// Un clic sur le champ de recherche avant que la page soit prête serait perdu : il est noté, puis rejoué.
const { open: searchOpen } = useContentSearch()

onNuxtReady(() => {
  if (window.__searchRequested) {
    searchOpen.value = true
  }
})

useHead({
  script: [
    {
      innerHTML: 'addEventListener(\'click\',e=>{if(e.target.closest(\'[data-search-trigger]\'))window.__searchRequested=true},true)',
      tagPosition: 'head'
    }
  ],
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
    // Graisses du premier affichage (texte courant et titres) : chargées avant que le CSS ne les demande.
    { rel: 'preload', href: '/fonts/Sora-Regular.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
    { rel: 'preload', href: '/fonts/Sora-SemiBold.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
  ],
  htmlAttrs: {
    lang: 'fr'
  }
})

useSeoMeta({
  titleTemplate: `%s - ${seo?.siteName}`,
  ogSiteName: seo?.siteName,
  twitterCard: 'summary_large_image'
})

// Chemins des pages existantes : un dossier dont l'index est masqué de la navigation (navigation: false)
// y apparaît sans page, comme un dossier qui n'en a pas.
const { data: pagePaths } = await useAsyncData('page-paths', async () => {
  const pages = await queryCollection('docs').where('extension', '=', 'md').select('path').all()
  return pages.map(page => page.path)
})

const linkedNavigation = computed(() => {
  const items = linkFolders(collapseSingleIndex(withTrailingSlashes(navigation.value ?? [])), new Set(pagePaths.value ?? []))
  return promoteToTop(items, '/guides/pour-commencer', 'i-tabler-rocket')
})

// navigation : chemins bruts (surtitre des pages, recherche qui les associe aux sections indexées) ;
// linkedNavigation : chemins des liens de la barre latérale, avec slash final.
provide('navigation', navigation)
provide('linkedNavigation', linkedNavigation)
provide('pagePaths', computed(() => new Set(pagePaths.value ?? [])))
</script>

<template>
  <UApp
    :locale="fr"
    :toaster="{ position: 'bottom-center', duration: 3000 }"
  >
    <NuxtLoadingIndicator color="var(--color-orange-500)" />

    <AppHeader />

    <UMain>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UMain>

    <AppFooter />

    <ClientOnly>
      <LazyAppSearch :navigation="navigation" />
    </ClientOnly>
  </UApp>
</template>
