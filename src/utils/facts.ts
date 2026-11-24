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
  '30': 'Arena',
  '33': 'Swarm',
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
