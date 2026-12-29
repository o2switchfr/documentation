<script setup lang="ts">
// Les pages populaires viennent de app/utils/sections.ts, comme la recherche (AppSearch.vue).
</script>

<template>
  <!-- Bandeau bleu nuit dans les deux thèmes, dans le prolongement de l'en-tête : la classe dark lui donne les couleurs sombres. -->
  <section class="dark navy-band navy-duo navy-stars relative mx-3 mt-3 rounded-[20px] sm:mx-4">
    <UContainer class="max-w-7xl py-8 sm:py-16 lg:py-20">
      <div class="flex items-center justify-between gap-10">
        <div class="min-w-0 flex-1">
          <h1 class="text-3xl font-extrabold tracking-tight text-balance text-highlighted sm:text-6xl">
            La documentation <span class="text-primary">o2switch</span>
          </h1>
          <p class="mt-3 text-base text-balance text-muted sm:mt-4 sm:text-xl">
            Outils cPanel, domaines, emails&nbsp;: tout est expliqué pas à pas
          </p>

          <UContentSearchButton
            data-search-trigger
            :collapsed="false"
            label="Rechercher dans la documentation"
            color="neutral"
            variant="solid"
            size="lg"
            class="mt-6 h-12 w-full max-w-xl rounded-xl px-4 text-base sm:mt-8"
          >
            <template #default>
              <span class="sm:hidden">Rechercher</span>
              <span class="max-sm:hidden">Rechercher dans la documentation</span>
            </template>
            <template #trailing>
              <SearchShortcut />
            </template>
          </UContentSearchButton>
        </div>

        <img
          src="/img/illustration/librarian-tiger.svg"
          alt=""
          width="1400"
          height="880"
          loading="lazy"
          decoding="async"
          class="hidden h-auto w-96 shrink-0 lg:block"
        >
      </div>

      <!-- Sur petit écran, les liens forment une grille de deux colonnes ; entre les deux, ils défilent jusqu'au bord du bandeau. -->
      <nav
        aria-label="Pages les plus consultées"
        class="mt-5 grid grid-cols-2 gap-2 [scrollbar-width:none] sm:-mx-6 sm:mt-8 sm:flex sm:snap-x sm:scroll-px-6 sm:flex-nowrap sm:gap-2.5 sm:overflow-x-auto sm:px-6 lg:mx-0 lg:mt-10 lg:flex-wrap lg:px-0"
      >
        <UButton
          v-for="page in POPULAR_PAGES"
          :key="page.to"
          :to="page.to"
          color="neutral"
          variant="soft"
          size="md"
          class="shrink-0 snap-start bg-(--ui-bg-elevated) backdrop-blur-md hover:bg-(--ui-bg-accented) max-sm:min-h-14 max-sm:items-center max-sm:gap-2.5 max-sm:rounded-lg max-sm:bg-white/6 max-sm:px-3 max-sm:py-2 max-sm:text-left max-sm:text-xs max-sm:leading-snug max-sm:ring max-sm:ring-white/10"
        >
          <UIcon
            :name="page.icon"
            class="size-5 shrink-0 text-primary sm:hidden"
          />
          {{ page.label }}
        </UButton>
      </nav>
    </UContainer>
  </section>
</template>
