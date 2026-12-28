<script setup lang="ts">
import { getCpanelTool } from '~/utils/cpanel-tool'

const props = defineProps<{
  tool: string
}>()

const tool = getCpanelTool(props.tool)
const offers = tool.offers.map(offer => offer.name)
</script>

<template>
  <UPageCard
    :to="tool.to"
    variant="soft"
    class="h-full rounded-xl hover:ring-2 hover:ring-primary/60"
    :ui="{ container: 'p-4 sm:p-4 gap-y-0', wrapper: 'gap-0' }"
  >
    <div class="flex items-start gap-3.5">
      <div class="cpanel-tile flex size-14 shrink-0 items-center justify-center rounded-lg bg-default">
        <CpanelIcon
          :tool="tool.icon"
          :title="tool.name"
        />
      </div>
      <div class="min-w-0">
        <p class="font-semibold text-highlighted">
          {{ tool.name }}
        </p>
        <p class="mt-0.5 line-clamp-2 text-sm text-muted">
          {{ tool.desc }}
        </p>
        <ul
          aria-label="Offres incluant cet outil"
          class="mt-2.5 flex flex-wrap gap-1"
        >
          <li
            v-for="offer in offers"
            :key="offer"
            class="rounded-md bg-default px-2 py-0.5 text-[11px]/4 font-semibold text-muted"
          >
            {{ offer }}
          </li>
        </ul>
      </div>
    </div>
  </UPageCard>
</template>
