<script setup lang="ts">
// ⌘ sur Mac, Ctrl ailleurs : useKbd lit la plateforme côté navigateur.
const { macOS } = useKbd()

const KEY = 'inline-flex h-5 min-w-5 items-center justify-center rounded border border-current/20 px-1 font-sans text-xs/none font-medium opacity-60'
</script>

<template>
  <span
    class="flex items-center gap-1 max-sm:hidden"
    aria-hidden="true"
  >
    <kbd :class="KEY">{{ macOS ? '⌘' : 'Ctrl' }}</kbd>
    <kbd :class="KEY">K</kbd>
  </span>
</template>
