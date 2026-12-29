<script setup lang="ts">
defineOptions({
  inheritAttrs: false
})

defineProps<{
  headline?: string
  title?: string
}>()
</script>

<template>
  <div
    class="w-full h-full flex relative overflow-hidden bg-[#faf7f1]"
    data-theme="light"
  >
    <img
      src="/brand/o2switch-logo-light-bg.svg"
      alt="o2switch"
      width="231"
      height="52"
      class="absolute left-20 top-18"
    >
    <span class="absolute right-20 top-22 text-2xl font-semibold text-[#5c6b80]">faq.o2switch.fr</span>

    <div class="absolute left-20 bottom-22 flex flex-col gap-5 w-[1010px]">
      <!-- « Accueil » (pages de rubrique) n'apprend rien : pas de libellé dans ce cas. -->
      <span
        v-if="headline && headline !== 'Accueil'"
        class="text-[28px] font-semibold text-[#c84210]"
      >
        {{ headline }}
      </span>

      <h1
        v-if="title"
        :class="title.length > 70 ? 'text-[54px]/[64px]' : 'text-[64px]/[74px]'"
        class="font-extrabold tracking-tight text-[#102237]"
        :style="{ lineClamp: 3, textOverflow: 'ellipsis' }"
      >
        {{ title }}
      </h1>
    </div>

    <!-- Liseré aux couleurs du site : bleu nuit, bleu, cyan. -->
    <div
      class="absolute left-0 bottom-0 w-full h-[18px]"
      :style="{ backgroundImage: 'linear-gradient(90deg, #102237 0%, #2570e1 55%, #0fa8c8 100%)' }"
    />
  </div>
</template>
