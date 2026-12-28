<script setup lang="ts">
// Menu de la documentation. UContentNavigation ne sait pas séparer le lien d'un dossier de son dépliage :
// ici le libellé ouvre la page de la rubrique et le chevron la déplie. Une seule branche ouverte par niveau.
import type { DocsNavItem } from '~/utils/navigation'

const { items, level = 0 } = defineProps<{
  items: DocsNavItem[]
  level?: number
}>()

const route = useRoute()
const currentPath = computed(() => route.path.endsWith('/') ? route.path : `${route.path}/`)

const contains = (item: DocsNavItem): boolean =>
  item.path === currentPath.value || (item.children?.some(contains) ?? false)

const open = ref(items.find(item => item.children && contains(item))?.path)

watch(currentPath, () => {
  const branch = items.find(item => item.children && contains(item))
  if (branch) open.value = branch.path
})

function toggle(path: string) {
  open.value = open.value === path ? undefined : path
}

// La page courante reste visible dans le menu, même profond dans une longue liste.
if (!level) {
  const reveal = () => nextTick(() => document.querySelector('nav[aria-label="Documentation"] [aria-current="page"]')?.scrollIntoView({ block: 'nearest' }))
  onMounted(reveal)
  watch(currentPath, reveal)
}

const FOCUS = 'focus-visible:outline-3 focus-visible:outline-primary/25'

// Trois niveaux, trois graisses : la rubrique (avec sa pastille d'icône), la sous-rubrique, la page.
function rowClass(item: DocsNavItem) {
  if (item.path === currentPath.value) return 'bg-primary/10 font-semibold text-primary'
  const expanded = open.value === item.path
  if (level === 0) return 'font-semibold text-highlighted hover:bg-elevated/60'
  if (item.children) return expanded ? 'font-semibold text-highlighted hover:bg-elevated/60' : 'font-medium text-toned hover:bg-elevated/60 hover:text-highlighted'
  return 'text-muted hover:bg-elevated/60 hover:text-highlighted'
}

function tileClass(item: DocsNavItem) {
  const current = item.path === currentPath.value || open.value === item.path
  return current ? 'bg-primary text-white' : 'bg-elevated/70 text-muted'
}
</script>

<template>
  <component
    :is="level ? 'div' : 'nav'"
    :aria-label="level ? undefined : 'Documentation'"
  >
    <ul
      class="flex flex-col gap-0.5"
      :class="{
        'gap-1': level === 0,
        'mt-0.5 mb-2 ms-9.5': level === 1,
        'mt-0.5 mb-1 ms-3 border-s border-default ps-2': level > 1
      }"
    >
      <li
        v-for="item in items"
        :key="item.path"
      >
        <div
          class="flex items-center rounded-lg text-sm transition-colors"
          :class="rowClass(item)"
        >
          <span
            v-if="level === 0 && item.icon"
            class="ms-1 flex size-7 shrink-0 items-center justify-center rounded-md transition-colors"
            :class="tileClass(item)"
            aria-hidden="true"
          >
            <UIcon
              :name="String(item.icon)"
              class="size-4.5"
            />
          </span>

          <button
            v-if="item.children && !item.linked"
            type="button"
            class="min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-start text-pretty max-lg:py-2.5"
            :class="FOCUS"
            :aria-expanded="open === item.path"
            @click="toggle(item.path)"
          >
            {{ item.title }}
          </button>
          <NuxtLink
            v-else
            :to="item.path"
            class="min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-pretty max-lg:py-2.5"
            :class="FOCUS"
            :aria-current="item.path === currentPath ? 'page' : undefined"
            @click="item.children && (open = item.path)"
          >
            {{ item.title }}
          </NuxtLink>

          <button
            v-if="item.children"
            type="button"
            class="me-0.5 flex size-7 shrink-0 items-center justify-center rounded-md text-dimmed hover:text-highlighted"
            :class="FOCUS"
            :aria-expanded="open === item.path"
            :aria-label="`${open === item.path ? 'Replier' : 'Déplier'} ${item.title}`"
            @click="toggle(item.path)"
          >
            <UIcon
              name="i-tabler-chevron-right"
              class="size-4 transition-transform motion-reduce:transition-none"
              :class="open === item.path && 'rotate-90'"
            />
          </button>
        </div>

        <DocsNav
          v-if="item.children && open === item.path"
          :items="item.children"
          :level="level + 1"
        />
      </li>
    </ul>
  </component>
</template>
