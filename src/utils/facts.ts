/** Italian labels and formatting for Data Dragon facts (wiki data is en_US). */

const SEGMENT_LABELS: Record<string, string> = {
  Title: 'Titolo',
  Tags: 'Ruoli',
  Stats: 'Statistiche',
  Passive: 'Passiva',
  Name: 'Nome',
  Effect: 'Effetto',
  Cooldown: 'Ricarica',
  Cost: 'Costo',
  Components: 'Componenti',
  Maps: 'Mappe',
  Style: 'Albero',
  Modes: 'Modalità',
  'Summoner level': 'Livello evocatore',
  base: 'Combinazione',
  total: 'Totale',
  sell: 'Vendita',
  purchasable: 'Acquistabile',
  Key: 'Chiave',
  Resource: 'Risorsa',
  Ratings: 'Valutazioni',
  Skins: 'Skin',
  Lore: 'Storia',
  'Ally tips': 'Consigli (giocando con)',
  'Enemy tips': 'Consigli (giocando contro)',
  'Spell ID': 'ID abilità',
  'Max rank': 'Livello massimo',
  Range: 'Gittata',
  Tooltip: 'Descrizione dettagliata',
  'Level up': 'Aumento di livello',
  'Effect values': 'Valori effetto',
  Ratios: 'Rapporti',
  Image: 'Immagine',
  Icon: 'Icona',
  Slot: 'Slot',
  Summary: 'Sintesi',
  Plaintext: 'Descrizione breve',
  'Builds into': 'Si combina in',
  Depth: 'Profondità ricetta',
  'Parent skin': 'Skin base',
  Chromas: 'Chroma',
}

/** Champion base stats, paired with their per-level growth like on the LoL wiki. */
export const CHAMPION_STATS: Array<{
  key: string
  perLevel?: string
  label: string
  percentGrowth?: boolean
}> = [
  { key: 'hp', perLevel: 'hpperlevel', label: 'Salute' },
  { key: 'hpregen', perLevel: 'hpregenperlevel', label: 'Rigenerazione salute' },
  { key: 'mp', perLevel: 'mpperlevel', label: 'Risorsa' },
  { key: 'mpregen', perLevel: 'mpregenperlevel', label: 'Rigenerazione risorsa' },
  { key: 'attackdamage', perLevel: 'attackdamageperlevel', label: 'Attacco fisico' },
  {
    key: 'attackspeed',
    perLevel: 'attackspeedperlevel',
    label: "Velocità d'attacco",
    percentGrowth: true,
  },
  { key: 'armor', perLevel: 'armorperlevel', label: 'Armatura' },
  { key: 'spellblock', perLevel: 'spellblockperlevel', label: 'Resistenza magica' },
  { key: 'movespeed', label: 'Velocità di movimento' },
  { key: 'attackrange', label: "Gittata d'attacco" },
  { key: 'crit', perLevel: 'critperlevel', label: 'Critico' },
]

const STAT_LABELS: Record<string, string> = {
  ...Object.fromEntries(CHAMPION_STATS.map((stat) => [stat.key, stat.label])),
  ...Object.fromEntries(
    CHAMPION_STATS.filter((stat) => stat.perLevel).map((stat) => [
      stat.perLevel!,
      `${stat.label} per livello`,
    ]),
  ),
  FlatHPPoolMod: 'Salute',
  FlatMPPoolMod: 'Mana',
  FlatHPRegenMod: 'Rigenerazione salute',
  PercentHPRegenMod: 'Rigenerazione salute',
  FlatPhysicalDamageMod: 'Attacco fisico',
  FlatMagicDamageMod: 'Potere magico',
  FlatArmorMod: 'Armatura',
  FlatSpellBlockMod: 'Resistenza magica',
  FlatMovementSpeedMod: 'Velocità di movimento',
  PercentMovementSpeedMod: 'Velocità di movimento',
  PercentAttackSpeedMod: "Velocità d'attacco",
  FlatCritChanceMod: 'Probabilità di critico',
  PercentLifeStealMod: 'Rubavita',
}

/** Item stats stored as ratios (0.25 → 25%). */
const PERCENT_STATS = new Set([
  'PercentAttackSpeedMod',
  'FlatCritChanceMod',
  'PercentLifeStealMod',
  'PercentMovementSpeedMod',
  'PercentHPRegenMod',
])

export const MAP_LABELS: Record<string, string> = {
  '11': 'Landa degli evocatori',
  '12': 'Abisso ululante',
  '21': 'Nexus Blitz',
  '22': 'Teamfight Tactics',
  '30': 'Arena',
  '33': 'Swarm',
  '453': 'Landa classica (League Classic)',
}

/** Map label, or the bare Data Dragon map id when no name is known. */
export function mapLabel(id: string): string {
  return MAP_LABELS[id] ?? `Mappa ${id}`
}

export const MODE_LABELS: Record<string, string> = {
  CLASSIC: 'Classica',
  ARAM: 'ARAM',
  URF: 'URF',
  CHERRY: 'Arena',
  NEXUSBLITZ: 'Nexus Blitz',
  ONEFORALL: 'Uno per tutti',
  ULTBOOK: 'Ultimate Spellbook',
  TUTORIAL: 'Tutorial',
  PRACTICETOOL: 'Strumento di allenamento',
  ARSR: 'ARSR',
  ASSASSINATE: 'Assassinio',
  STRAWBERRY: 'Swarm',
}

const NUMBER = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 3 })

export function formatNumber(value: number): string {
  return NUMBER.format(value)
}

export function statLabel(key: string): string {
  return (
    STAT_LABELS[key] ??
    key
      .replace(/^(Flat|Percent)/, '')
      .replace(/Mod$/, '')
      .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
  )
}

export function formatItemStat(key: string, value: number): string {
  return PERCENT_STATS.has(key) ? `${formatNumber(value * 100)}%` : formatNumber(value)
}

/** "W / Cooldown" → "W · Ricarica", "Maps / 30" → "Mappe · Arena", "Stats / hp" → "Statistiche · Salute". */
export function fieldLabel(field: string): string {
  const segments = field.split(' / ')
  return segments
    .map((segment, index) => {
      const parent = segments[index - 1]
      if (parent === 'Stats') return statLabel(segment)
      if (parent === 'Maps') return MAP_LABELS[segment] ?? `Mappa ${segment}`
      return SEGMENT_LABELS[segment] ?? segment
    })
    .join(' · ')
}

/** Ranked values ([7, 7, 7]) collapse when identical, like the LoL wiki. */
export function formatRanks(values: readonly number[]): string {
  if (values.length && values.every((value) => value === values[0])) return formatNumber(values[0]!)
  return values.map(formatNumber).join(' / ')
}

export function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'sì' : 'no'
  if (typeof value === 'number') return formatNumber(value)
  if (Array.isArray(value)) {
    return value.every((item) => typeof item === 'number')
      ? value.map(formatNumber).join(' / ')
      : value.map(formatValue).join(', ')
  }
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/** Long prose values get a word diff instead of a before → after pair. */
export function isProse(value: unknown): value is string {
  return typeof value === 'string' && value.length > 40
}

export type TooltipSegment = { text: string; missing?: false } | { text: string; missing: true }

/** Placeholders that append optional text (mode modifiers), not numeric values. */
const APPEND_PLACEHOLDERS = new Set(['spellmodifierdescriptionappend'])

/**
 * Splits a Data Dragon tooltip on the placeholders the backend could not resolve
 * (`{{ basedamage }}`: values Riot does not publish), so they can be marked, not invented.
 */
export function splitTooltip(text: string): TooltipSegment[] {
  const segments: TooltipSegment[] = []
  let last = 0
  for (const match of text.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index) })
    if (!APPEND_PLACEHOLDERS.has(match[1]!.toLowerCase()))
      segments.push({ text: match[1]!, missing: true })
    last = match.index + match[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}

/** Data Dragon `info` ratings (0–10). */
export const RATING_LABELS: Record<string, string> = {
  attack: 'Attacco',
  defense: 'Difesa',
  magic: 'Magia',
  difficulty: 'Difficoltà',
}

export interface SkinFacts {
  Name: string
  Chromas: boolean
  'Parent skin'?: number
}

export interface SkinGroup {
  num: string
  name: string
  chromas: string[]
}

/** Skins with their chromas (entries with a parent skin) nested under the parent. */
export function groupSkins(skins: Record<string, SkinFacts>): SkinGroup[] {
  const groups = new Map<string, SkinGroup>()
  const orphans: Array<[string, SkinFacts]> = []
  for (const [num, skin] of Object.entries(skins)) {
    if (skin['Parent skin'] === undefined) groups.set(num, { num, name: skin.Name, chromas: [] })
    else orphans.push([num, skin])
  }
  for (const [num, skin] of orphans) {
    const parent = groups.get(String(skin['Parent skin']))
    if (parent) parent.chromas.push(skin.Name)
    else groups.set(num, { num, name: skin.Name, chromas: [] })
  }
  return [...groups.values()].sort((a, b) => Number(a.num) - Number(b.num))
}

/** Optional item fields shown in the details box, in display order. */
export const ITEM_DETAIL_LABELS: Record<string, string> = {
  Depth: 'Livello ricetta',
  Group: 'Gruppo',
  Stacks: 'Cariche',
  Consumed: 'Consumabile',
  'Consume on full': 'Consumato a pieno',
  'In store': 'In negozio',
  Hidden: 'Nascosto',
  'Required champion': 'Campione richiesto',
  'Required ally': 'Alleato richiesto',
  'Special recipe': 'Ricetta speciale',
}
