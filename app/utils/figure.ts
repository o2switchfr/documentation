/** Largeur maximale du cadre d'une capture : il épouse l'image, sans l'agrandir ni dépasser 70 % de la hauteur d'écran. */
export function frameWidth(width?: number, height?: number): string {
  if (!width || !height) {
    return '48rem'
  }
  const ratio = Number((width / height).toFixed(4))
  return `max(16rem, min(48rem, ${width}px + 1.5rem, 70vh * ${ratio} + 1.5rem))`
}
