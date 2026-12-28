<script setup lang="ts">
const title = 'Tous les tags'
const description = 'Les pages de la documentation o2switch, regroupées par thème.'

const { data: counts } = await useAsyncData('tag-counts', async () => {
  const pages = await queryCollection('docs').select('tags').all()
  const result: Record<string, number> = {}
  for (const tag of pages.flatMap(page => page.tags ?? [])) {
    result[tag] = (result[tag] ?? 0) + 1
  }
  return result
})

function countLabel(slug: string) {
  const count = counts.value?.[slug] ?? 0
  return `${count} ${count > 1 ? 'pages' : 'page'}`
}

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description
})
</script>

<template>
  <UContainer class="max-w-5xl pb-12">
    <PageHero
      :title="title"
      :description="description"
      :breadcrumb="[{ label: 'Accueil', to: '/' }]"
      :tool-offers="[]"
    />

    <ul class="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <li
        v-for="tag in TAGS"
        :key="tag.slug"
      >
        <NuxtLink
          :to="`/tags/${tag.slug}/`"
          class="flex h-full flex-col rounded-xl bg-elevated/50 p-4 ring-primary/60 hover:bg-elevated hover:ring-2 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <span class="font-semibold text-highlighted">{{ tag.label }}</span>
          <span class="mt-1 line-clamp-2 text-sm text-muted">{{ tag.description }}</span>
          <span class="mt-auto pt-3 text-xs font-medium text-dimmed tabular-nums">{{ countLabel(tag.slug) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </UContainer>
</template>
