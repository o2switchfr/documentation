<script setup lang="ts">
const props = defineProps<{
  id: string
  title?: string
}>()

// Façade légère : la miniature d'abord, le lecteur YouTube seulement après le clic.
const playing = ref(false)
</script>

<template>
  <div class="relative mx-auto my-8 aspect-video max-w-3xl overflow-hidden rounded-[10px] bg-navy-950">
    <iframe
      v-if="playing"
      :src="`https://www.youtube-nocookie.com/embed/${props.id}?autoplay=1&rel=0`"
      :title="props.title"
      class="absolute inset-0 size-full"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
    />
    <button
      v-else
      type="button"
      class="group absolute inset-0 size-full cursor-pointer"
      :aria-label="`Lire la vidéo : ${props.title ?? ''}`"
      @click="playing = true"
    >
      <img
        :src="`https://i.ytimg.com/vi_webp/${props.id}/maxresdefault.webp`"
        :alt="props.title ?? ''"
        loading="lazy"
        class="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
      >
      <span class="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-primary text-navy-950 shadow-lg transition-transform group-hover:scale-110 motion-reduce:transition-none">
        <UIcon
          name="i-tabler-player-play-filled"
          class="ms-1 size-6"
        />
      </span>
    </button>
  </div>
</template>
