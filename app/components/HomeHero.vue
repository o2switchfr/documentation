<script setup lang="ts">
// Les pages populaires viennent de app/utils/sections.ts, comme la recherche (AppSearch.vue).
</script>

<template>
  <!-- Bandeau bleu nuit dans les deux thèmes, dans le prolongement de l'en-tête : la classe dark lui donne les couleurs sombres. -->
  <section class="dark navy-band navy-duo navy-stars relative mx-3 mt-3 rounded-[20px] sm:mx-4">
    <UContainer class="max-w-7xl py-16 lg:py-20">
      <div class="flex items-center justify-between gap-10">
        <div class="min-w-0 flex-1">
          <h1 class="text-3xl font-extrabold tracking-tight text-balance text-highlighted sm:text-6xl">
            La documentation <span class="text-primary">o2switch</span>
          </h1>
          <p class="mt-4 text-lg text-balance text-muted sm:text-xl">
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

      <!-- Sur petit écran, la liste défile sur une ligne, jusqu'au bord du bandeau. -->
      <nav
        aria-label="Pages les plus consultées"
        class="mt-8 -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:mt-10 lg:flex-wrap lg:px-0"
      >
        <UButton
          v-for="page in POPULAR_PAGES"
          :key="page.to"
          :to="page.to"
          :label="page.label"
          color="neutral"
          variant="soft"
          size="md"
          class="shrink-0 snap-start bg-(--ui-bg-elevated) backdrop-blur-md hover:bg-(--ui-bg-accented)"
        />
      </nav>
    </UContainer>
  </section>
</template>
