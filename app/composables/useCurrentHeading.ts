import { useEventListener } from '@vueuse/core'

/** Distance sous le haut de la fenêtre (en-tête fixe + marge) à partir de laquelle un titre compte comme « atteint ». */
const REACHED_OFFSET = 120

/**
 * Titre de la section en cours de lecture : le dernier titre dont le haut a passé le repère, en bas de page le dernier
 * titre. Un seul titre à la fois, contrairement au scrollspy de Nuxt UI qui retient tous les titres visibles.
 */
export function useCurrentHeading(ids: Ref<string[]>) {
  const route = useRoute()
  const current = ref<string>()

  function update() {
    const first = ids.value[0]
    if (!first) {
      current.value = undefined
      return
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    if (atBottom) {
      current.value = ids.value.at(-1)
      return
    }
    let found = first
    for (const id of ids.value) {
      const heading = document.getElementById(id)
      if (!heading) {
        continue
      }
      if (heading.getBoundingClientRect().top > REACHED_OFFSET) {
        break
      }
      found = id
    }
    current.value = found
  }

  useEventListener('scroll', update, { passive: true })
  onMounted(update)
  watch([() => route.path, ids], update, { flush: 'post' })

  return { current }
}
