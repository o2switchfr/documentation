<script setup lang="ts">
import type { NuxtError } from '#app'
import { fr } from '@nuxt/ui/locale'

const props = defineProps<{
  error: NuxtError
}>()

useHead({
  htmlAttrs: {
    lang: 'fr'
  }
})

useSeoMeta({
  title: 'Page introuvable',
  description: 'Cette page n\'existe pas ou a été déplacée.'
})

const { data: navigation } = await useAsyncData('navigation', () => queryCollectionNavigation('docs'))

const { data: pagePaths } = await useAsyncData('page-paths', async () => {
  const pages = await queryCollection('docs').where('extension', '=', 'md').select('path').all()
  return pages.map(page => page.path)
})

const linkedNavigation = computed(() => {
  const items = linkFolders(collapseSingleIndex(withTrailingSlashes(navigation.value ?? [])), new Set(pagePaths.value ?? []))
  return promoteToTop(items, '/guides/pour-commencer', 'i-tabler-rocket')
})

provide('navigation', navigation)
provide('linkedNavigation', linkedNavigation)

const notFound = computed(() => props.error.statusCode === 404)
</script>

<template>
  <UApp :locale="fr">
    <AppHeader />

    <UMain>
      <!-- Même bandeau que l'accueil : la page perdue reste dans le site, avec la recherche au premier plan. -->
      <section class="dark navy-band navy-duo navy-stars relative mx-3 mt-3 rounded-[20px] sm:mx-4">
        <UContainer class="max-w-5xl py-14 lg:py-20">
          <div class="flex items-center justify-between gap-10">
            <div class="min-w-0 flex-1">
              <p class="text-7xl/none font-bold tracking-tight text-primary tabular-nums sm:text-8xl/none">
                {{ error.statusCode }}
              </p>
              <h1 class="mt-5 text-3xl font-bold tracking-tight text-balance text-highlighted sm:text-4xl">
                {{ notFound ? 'Cette page est introuvable' : 'Une erreur est survenue' }}
              </h1>
              <p class="mt-4 max-w-xl text-lg text-pretty text-muted">
                {{ notFound
                  ? 'Elle a peut-être été déplacée ou son adresse est incorrecte. Cherchez son sujet ou repartez d\'une rubrique.'
                  : error.statusMessage }}
              </p>

              <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <UContentSearchButton
                  data-search-trigger
                  :collapsed="false"
                  label="Rechercher dans la documentation"
                  color="neutral"
                  variant="solid"
                  size="lg"
                  class="h-12 w-full max-w-md rounded-xl px-4 text-base"
                >
                  <template #default>
                    <span class="sm:hidden">Rechercher</span>
                    <span class="max-sm:hidden">Rechercher dans la documentation</span>
                  </template>
                  <template #trailing>
                    <SearchShortcut />
                  </template>
                </UContentSearchButton>
                <UButton
                  to="/"
                  label="Accueil"
                  icon="i-tabler-home"
                  color="neutral"
                  variant="soft"
                  size="lg"
                  class="justify-center bg-(--ui-bg-elevated) hover:bg-(--ui-bg-accented)"
                />
              </div>
            </div>

            <img
              src="/img/illustration/astronaut-tiger.svg"
              alt=""
              width="1794"
              height="1317"
              class="hidden h-auto w-80 shrink-0 lg:block"
            >
          </div>
        </UContainer>
      </section>

      <UContainer class="max-w-5xl py-10">
        <h2 class="mb-4 text-xl font-bold text-highlighted">
          Rubriques
        </h2>
        <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <li
            v-for="section in SECTIONS"
            :key="section.to"
          >
            <NuxtLink
              :to="section.to"
              class="flex h-full items-center gap-3 rounded-xl bg-white p-4 text-sm font-semibold text-highlighted ring-primary hover:ring-2 focus-visible:outline-2 focus-visible:outline-primary lg:flex-col lg:items-start dark:bg-elevated/60"
            >
              <UIcon
                :name="section.icon"
                class="size-6 shrink-0 text-primary"
              />
              {{ section.title }}
            </NuxtLink>
          </li>
        </ul>
      </UContainer>
    </UMain>

    <AppFooter />

    <ClientOnly>
      <LazyAppSearch :navigation="navigation" />
    </ClientOnly>
  </UApp>
</template>
