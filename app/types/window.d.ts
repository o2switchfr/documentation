export {}

declare global {
  interface Window {
    /** Clic sur la recherche reçu avant que la page soit prête (script en tête de app.vue). */
    __searchRequested?: boolean
  }
}
