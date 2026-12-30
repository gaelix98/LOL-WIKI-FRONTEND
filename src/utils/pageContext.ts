/** Short Italian label telling apart pages that share a title (e.g. five pages named "Aatrox"). */
export function pageContext(slug: string): string {
  const path = slug.replace(/^\/+/, '')
  const [first, second, third] = path.split('/')

  if (first === 'knowledge') {
    if (second === 'patches') return 'Note della patch'
    if (second === 'lore') return 'Lore · riassunto'
  }
  if (first !== 'facts') return ''

  if (second === 'lore') {
    return `Lore · ${LORE_KINDS[third ?? ''] ?? 'pagina'}`
  }
  const classic = second === 'classic'
  const kind = classic ? third : second
  const label = CATALOG_KINDS[kind ?? '']
  if (!label) return ''
  return classic ? `${label} · League Classic` : label
}

const LORE_KINDS: Record<string, string> = {
  champions: 'campione',
  stories: 'racconto',
  articles: 'articolo',
  universes: 'universo',
  regions: 'regione',
  races: 'razza',
  legacy: 'versione precedente',
  media: 'media',
}

const CATALOG_KINDS: Record<string, string> = {
  champions: 'Campione',
  items: 'Oggetto',
  runes: 'Runa',
  'summoner-spells': 'Incantesimo',
}
