<script setup lang="ts">
defineOptions({
  inheritAttrs: false
})

defineProps<{
  headline?: string
  title?: string
  description?: string
}>()
</script>

<template>
  <div
    class="w-full h-full flex bg-[#102237] relative overflow-hidden"
    data-theme="dark"
  >
    <div class="absolute top-0 left-0 w-1.5 h-full bg-[#f9581d]" />

    <div class="flex flex-col justify-between flex-1 px-20 py-16">
      <div />

      <div class="flex flex-col gap-5">
        <span
          v-if="headline"
          class="text-2xl font-medium text-[#f9581d]"
        >
          {{ headline }}
        </span>

        <h1
          v-if="title"
          class="text-6xl font-bold text-[#faf7f1]"
        >
          {{ title }}
        </h1>

        <p
          v-if="description"
          class="text-3xl/11 text-[#a8b2bf]"
          :style="{ lineClamp: 2, textOverflow: 'ellipsis' }"
        >
          {{ description }}
        </p>
      </div>

      <div class="flex items-center gap-4">
        <div class="flex text-3xl font-bold text-[#faf7f1]">
          <span>o</span>
          <span class="text-[#f9581d]">2</span>
          <span>switch</span>
        </div>
        <div class="h-px flex-1 bg-[#1c3350]" />
        <span class="text-xl text-[#a8b2bf]">faq.o2switch.fr</span>
      </div>
    </div>
  </div>
</template>
