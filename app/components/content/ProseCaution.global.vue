<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>

<template>
  <!-- Surcharge du composant de prose Nuxt UI : paragraphes conservés, rendu commun DocAdmonition. -->
  <DocAdmonition
    type="caution"
    :title="title"
  >
    <slot />
  </DocAdmonition>
</template>
