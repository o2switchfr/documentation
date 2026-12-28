<script setup lang="ts">
import { withTrailingSlash } from 'ufo'

const route = useRoute()
const tag = TAGS.find(item => item.slug === route.params.tag)
if (!tag) {
  throw createError({ statusCode: 404, statusMessage: 'Page introuvable', fatal: true })
}

const { data: pages } = await useAsyncData(`tag-${tag.slug}`, async () => {
  const all = await queryCollection('docs').select('path', 'title', 'description', 'tags').all()
  return all
    .filter(page => page.tags?.includes(tag.slug))
    .sort((a, b) => a.title.localeCompare(b.title, 'fr'))
})

useSeoMeta({
  title: tag.label,
  description: tag.description,
  ogTitle: tag.label,
  ogDescription: tag.description
})
</script>

<template>
  <UContainer class="max-w-5xl pb-12">
    <!-- Le fil s'arrête au parent, comme sur les articles : sur mobile, seul ce retour reste affiché. -->
    <PageHero
      :title="tag.label"
      :description="tag.description"
      :breadcrumb="[{ label: 'Accueil', to: '/' }, { label: 'Tous les tags', to: '/tags/' }]"
      :tool-offers="[]"
    />

    <UPageGrid class="mt-8 lg:grid-cols-2">
      <UPageCard
        v-for="page in pages"
        :key="page.path"
        :to="withTrailingSlash(page.path)"
        :title="page.title"
        :description="page.description"
        variant="soft"
      />
    </UPageGrid>
  </UContainer>
</template>
