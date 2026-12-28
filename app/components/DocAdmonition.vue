<script setup lang="ts">
type AdmonitionType = 'callout' | 'note' | 'tip' | 'warning' | 'caution'

const props = defineProps<{
  type: AdmonitionType
  title?: string
}>()

/**
 * Rendu commun des admonitions (::note, ::tip, ::warning, ::caution, ::callout) : aplat pastel sans bordure,
 * icône alignée sur le titre. Contrairement aux composants natifs de Nuxt UI, le contenu n'est pas « déballé »
 * (mdc-unwrap) : les paragraphes restent séparés. Classes écrites en entier pour que Tailwind les détecte.
 */
const TYPES = {
  callout: { label: 'Remarque', icon: 'i-tabler-circle-dot', box: 'bg-elevated', accent: 'text-highlighted' },
  note: { label: 'Information', icon: 'i-tabler-info-circle', box: 'bg-info/10 dark:bg-info/15', accent: 'text-info' },
  tip: { label: 'Astuce', icon: 'i-tabler-circle-check', box: 'bg-success/10 dark:bg-success/15', accent: 'text-success' },
  warning: { label: 'Attention', icon: 'i-tabler-alert-circle', box: 'bg-warning/12 dark:bg-warning/15', accent: 'text-warning' },
  caution: { label: 'Danger', icon: 'i-tabler-circle-x', box: 'bg-error/10 dark:bg-error/15', accent: 'text-error' }
} as const

const config = computed(() => TYPES[props.type])
</script>

<template>
  <aside
    :data-admonition="props.type"
    class="my-5 rounded-xl px-5 py-4"
    :class="config.box"
  >
    <p class="flex items-center gap-2.5 text-base font-bold text-highlighted">
      <UIcon
        :name="config.icon"
        class="size-[1.1rem] shrink-0"
        :class="config.accent"
      />
      {{ props.title || config.label }}
    </p>
    <div class="mt-1.5 text-[0.95rem]/7 text-default *:my-2 *:first:mt-0 *:last:mb-0 [&_a]:text-default [&_a]:underline [&_a]:underline-offset-2">
      <slot />
    </div>
  </aside>
</template>
