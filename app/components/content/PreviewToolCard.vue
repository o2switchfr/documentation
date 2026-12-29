<script setup lang="ts">
import { getCpanelTool } from '~/utils/cpanel-tool'

const props = defineProps<{
  tool: string
}>()

// L'identité de l'outil (pastille, offres) est en tête de page : il ne reste ici que sa capture.
const tool = getCpanelTool(props.tool)
</script>

<template>
  <DocImage
    :src="`/img/docs/tools/${tool.icon}.png`"
    :alt="`Aperçu de l'outil ${tool.name}`"
    :caption="`Aperçu de l'outil ${tool.name} dans cPanel`"
  />
</template>
