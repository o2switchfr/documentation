import { withTrailingSlash } from 'ufo'

/** Redirige vers l'URL canonique avec slash final (les fichiers, comme /llms.txt, ne sont pas concernés). */
export default defineNuxtRouteMiddleware((to) => {
  if (to.path.endsWith('/') || /\.\w+$/.test(to.path)) {
    return
  }
  return navigateTo({ path: withTrailingSlash(to.path), query: to.query, hash: to.hash }, { redirectCode: 301, replace: true })
})
