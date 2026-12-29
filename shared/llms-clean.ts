/** Retire la syntaxe des composants Nuxt Content de llms-full.txt, en gardant leur texte et leurs liens. */

export type ToolResolver = (id: string) => { name: string, url: string } | undefined

const CALLOUTS: Record<string, string> = {
  note: 'Remarque',
  tip: 'Astuce',
  warning: 'Attention',
  caution: 'Important'
}

function attribute(attributes: string, name: string): string | undefined {
  return new RegExp(`${name}="([^"]*)"`).exec(attributes)?.[1]
}

/** Propriétés YAML d'un composant : une valeur par clé, les lignes plus indentées la prolongent. */
function properties(lines: string[]): Record<string, string> {
  const result: Record<string, string> = {}
  let key = ''
  for (const line of lines) {
    const match = /^\s*([a-zA-Z]+):\s*(.*)$/.exec(line)
    if (match?.[1]) {
      key = match[1]
      result[key] = match[2] ?? ''
    } else if (key) {
      result[key] = `${result[key]} ${line.trim()}`.trim()
    }
  }
  for (const name of Object.keys(result)) {
    result[name] = (result[name] ?? '').replace(/^(['"])(.*)\1$/, '$2')
  }
  return result
}

function opening(name: string, props: Record<string, string>): string | undefined {
  const title = props.title ?? props.label
  if (name === 'doc-image') return props.src ? `![${props.alt ?? title ?? ''}](${props.src})` : undefined
  const callout = CALLOUTS[name]
  if (callout) return title ? `**${callout} : ${title}**` : `**${callout} :**`
  if (!title) return undefined
  return props.to ? `**[${title}](${props.to})**` : `**${title}**`
}

function inline(text: string, tool: ToolResolver): string {
  return text
    .replace(/^[ \t]*:preview-tool-card\{[^}]*\}[ \t]*$/gm, '')
    .replace(/:tool-card\{([^}]*)\}/g, (_match, attributes: string) => {
      const found = tool(attribute(attributes, 'tool') ?? '')
      return found ? `- [${found.name}](${found.url})` : ''
    })
    .replace(/:youtube-video\{#([\w-]+)([^}]*)\}/g, (_match, id: string, attributes: string) =>
      `[Vidéo : ${attribute(attributes, 'title') ?? id}](https://www.youtube.com/watch?v=${id})`)
    .replace(/:u-badge\{([^}]*)\}/g, (_match, attributes: string) => {
      const label = attribute(attributes, 'label')
      return label ? `**(${label})**` : ''
    })
    .replace(/[ \t]*:(?:icon\{[^}]*\}|br\b)/g, '')
    .replace(/\[([^\]]*)\]\{\.[^}]*\}/g, '**($1)**')
    .replace(/([)>])\{[^}\n]*\}/g, '$1')
    .replace(/\[([^\]]+)\]\(https:\/\/faq\.o2switch\.fr\/#[^)]*\)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
}

export function cleanMarkdown(markdown: string, tool: ToolResolver): string {
  const lines = markdown.split('\n')
  const parts: { code: boolean, lines: string[] }[] = [{ code: false, lines: [] }]
  const indents: number[] = []
  let fence = ''
  const push = (line: string, code: boolean) => {
    const last = parts.at(-1)
    if (last && last.code === code) last.lines.push(line)
    else parts.push({ code, lines: [line] })
  }
  const dedent = (line: string) => line.replace(new RegExp(`^ {0,${indents.at(-1) ?? 0}}`), '')

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (fence) {
      push(dedent(line), true)
      if (marker?.startsWith(fence)) fence = ''
      continue
    }
    if (marker) {
      fence = marker
      push(dedent(line), true)
      continue
    }
    if (/^\s*:{2,}\s*$/.test(line)) {
      indents.pop()
      continue
    }
    const open = /^(\s*):{2,}([a-z][a-z-]*)(\{.*\})?\s*$/.exec(line)
    if (!open) {
      push(dedent(line), false)
      continue
    }
    const attributes = open[3] ?? ''
    const props: Record<string, string> = {}
    for (const [, key, value] of attributes.matchAll(/([a-zA-Z]+)="([^"]*)"/g)) {
      if (key) props[key] = value ?? ''
    }
    if (lines[i + 1]?.trim() === '---') {
      const end = lines.findIndex((next, index) => index > i + 1 && next.trim() === '---')
      if (end > 0) {
        Object.assign(props, properties(lines.slice(i + 2, end)))
        i = end
      }
    }
    indents.push(open[1]?.length ?? 0)
    const heading = opening(open[2] ?? '', props)
    if (heading) {
      push('', false)
      push(heading, false)
      push('', false)
    }
  }

  return parts
    .map(part => part.code ? part.lines.join('\n') : inline(part.lines.join('\n'), tool))
    .join('\n')
    .trim()
}

const TAGS = 'doc-image|u-badge|card-group|card|tool-card|preview-tool-card|note|tip|warning|caution|callout|icon|youtube-video|tabs-item|tabs|badge'
const TAG = new RegExp(`<(/?)(${TAGS})((?:\\s+:?[\\w-]+(?:="[^"]*")?)*)\\s*>`, 'g')
/** Composants sans texte : leur balise fermante, précédée de lignes vides, disparaît avec eux. */
const EMPTY = new RegExp(`(<(doc-image|u-badge|tool-card|preview-tool-card|icon|youtube-video)\\b(?:"[^"]*"|[^">])*>)\\s*</\\2>`, 'g')

function element(name: string, attributes: string, tool: ToolResolver, site: string): string {
  const read = (key: string) => attribute(attributes, key)?.replace(/&#x22;/g, '"')
  const absolute = (url: string) => (url.startsWith('/') ? `${site}${url}` : url)
  if (name === 'tool-card') {
    const found = tool(read('tool') ?? '')
    return found ? `- [${found.name}](${found.url})` : ''
  }
  if (name === 'youtube-video') return `[Vidéo : ${read('title') ?? read('id')}](https://www.youtube.com/watch?v=${read('id')})`
  if (name === 'u-badge') return read('label') ? `**(${read('label')})**` : ''
  const props: Record<string, string> = {}
  for (const key of ['title', 'label', 'alt']) {
    const value = read(key)
    if (value) props[key] = value
  }
  const src = read('src')
  const to = read('to')
  if (src) props.src = absolute(src)
  if (to) props.to = absolute(to)
  return opening(name, props) ?? ''
}

function cleanTags(text: string, tool: ToolResolver, site: string): string {
  return text
    .replace(EMPTY, '$1')
    .replace(/<badge>\s*([\s\S]*?)\s*<\/badge>/g, ' **($1)**')
    .replace(TAG, (_match, closing: string, name: string, attributes: string) =>
      closing ? '' : element(name, attributes, tool, site))
    .replace(/\n{3,}/g, '\n\n')
}

/** Même nettoyage pour les fichiers /raw/*.md, où les composants sont écrits sous forme de balises. */
export function cleanRawMarkdown(markdown: string, tool: ToolResolver, site: string): string {
  return markdown
    .split(/(^[ \t]*(?:`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*(?:`{3,}|~{3,})[ \t]*$)/m)
    .map((part, index) => (index % 2 ? part : cleanTags(part, tool, site)))
    .join('')
    .trim()
}
