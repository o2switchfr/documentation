<script setup lang="ts">
const props = defineProps<{
  tool: string
  title?: string
}>()

// Le léger drop-shadow renforce le trait très fin des pictogrammes. Classes du sprite cPanel (icon-<outil>), définies dans sprite.css et non générées par Tailwind.
const iconClass = computed(() => `icon-${props.tool}`)
</script>

<template>
  <span
    :title="props.title || `Outil ${props.tool}`"
    class="spriteicon_img [filter:drop-shadow(0_0_0.4px_rgb(16_34_55/70%))]"
    :class="iconClass"
    role="img"
    :aria-label="props.title || props.tool"
  />
</template>
