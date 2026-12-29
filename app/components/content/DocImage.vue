<script setup lang="ts">
import { frameWidth } from '~/utils/figure'

const props = defineProps<{
  src: string
  alt?: string
  caption?: string
  title?: string
  /** Dimensions écrites par la migration : place réservée à l'avance, image servie à cette largeur au plus. */
  width?: number
  height?: number
}>()

const maxWidth = computed(() => frameWidth(props.width, props.height))

const root = useTemplateRef<HTMLElement>('root')

// L'image agrandie est demandée sans dimensions et n'apparaît qu'au clic : la génération statique ne la verrait pas.
// L'appel au rendu serveur l'ajoute aux images à produire.
if (import.meta.server) {
  useImage()(props.src, { format: 'webp', quality: 80 })
}

// Décode l'image avant le clic : l'exemplaire agrandi, monté à l'ouverture, la trouve déjà prête.
function warm() {
  const src = root.value?.querySelector('img')?.currentSrc

  if (!src) {
    return
  }

  const preloaded = new Image()
  preloaded.src = src
  preloaded.decode().catch(() => {})
}
</script>

<template>
  <!-- Carte soft : l'image posée sur un fond doux, la légende en pied de carte. -->
  <figure
    ref="root"
    class="group/figure relative mx-auto my-8 overflow-hidden rounded-xl bg-elevated/60 p-2 sm:p-3"
    :style="{ maxWidth }"
    @pointerenter.once="warm"
    @focusin.once="warm"
    @touchstart.once.passive="warm"
  >
    <div class="relative flex justify-center overflow-hidden rounded-lg bg-default">
      <!-- Hauteur limitée : les captures composites ne dominent plus la page, le zoom montre l'original. -->
      <ProseImg
        :src="src"
        :alt="alt ?? ''"
        :title="title || alt"
        :width="width"
        :height="height"
        format="webp"
        :quality="80"
        densities="x1"
        loading="lazy"
        decoding="async"
        class="my-0! max-h-[70vh] w-full rounded-none object-contain dark:brightness-90"
      />
      <span class="pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-default/90 px-2.5 py-1.5 text-xs font-medium text-highlighted opacity-0 shadow-sm transition-opacity group-hover/figure:opacity-100 motion-reduce:transition-none">
        <UIcon
          name="i-tabler-zoom-in"
          class="size-4"
        />
        Agrandir
      </span>
    </div>
    <figcaption
      v-if="caption"
      class="flex items-start gap-2 px-2 pt-3 pb-1 text-sm/6 text-muted"
    >
      <UIcon
        name="i-tabler-photo"
        class="mt-1 size-4 shrink-0 text-dimmed"
      />
      {{ caption }}
    </figcaption>
  </figure>
</template>
