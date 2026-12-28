/** Texte sans accents et en minuscules : base de la comparaison des mots (sans dépendance, chargé avec chaque page). */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
