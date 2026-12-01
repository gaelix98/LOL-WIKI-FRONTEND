import { shallowRef } from 'vue'

/**
 * Progressive enhancement from Riot's public Data Dragon CDN: portraits plus Italian
 * champion titles and roles (the wiki only stores en_US facts). Disabled with
 * VITE_DDRAGON_ENABLED=false; everything degrades to wiki data and monograms.
 */
const ENABLED = import.meta.env.VITE_DDRAGON_ENABLED !== 'false'
const CDN = 'https://ddragon.leagueoflegends.com'
const LOCALE = 'it_IT'

const ROLE_LABELS: Record<string, string> = {
  Assassin: 'Assassino',
  Fighter: 'Combattente',
  Mage: 'Mago',
  Marksman: 'Tiratore',
  Support: 'Supporto',
  Tank: 'Tank',
}

export interface DragonChampion {
  name: string
  title: string
  tags: string[]
}

interface DragonIndex {
  version: string
  champions: Map<string, DragonChampion>
}

const index = shallowRef<DragonIndex | null>(null)
let loading: Promise<void> | null = null

async function loadIndex(): Promise<void> {
  const versions = (await (await fetch(`${CDN}/api/versions.json`)).json()) as string[]
  const version = versions[0]
  if (!version) return
  const response = await fetch(`${CDN}/cdn/${version}/data/${LOCALE}/champion.json`)
  const { data } = (await response.json()) as {
    data: Record<string, { id: string; name: string; title: string; tags: string[] }>
  }
  const champions = new Map<string, DragonChampion>()
  for (const champion of Object.values(data)) {
    champions.set(champion.id.toLowerCase(), {
      name: champion.name,
      title: champion.title,
      tags: champion.tags.map((tag) => ROLE_LABELS[tag] ?? tag),
    })
  }
  index.value = { version, champions }
}

export interface EntityArt {
  /** Square icon (items, spells, champion portraits). */
  icon?: string
  /** Wide splash art, champions only. */
  splash?: string
}

/** Art for a catalog entity at the exact Data Dragon version of the facts shown. */
export function entityArt(
  kind: string,
  id: string,
  version: string,
  facts: Record<string, unknown> = {},
): EntityArt {
  if (!ENABLED) return {}
  const base = `${CDN}/cdn/${version}/img`
  switch (kind) {
    case 'champions':
      return {
        icon: `${base}/champion/${id}.png`,
        splash: `${CDN}/cdn/img/champion/splash/${id}_0.jpg`,
      }
    case 'items':
      return { icon: `${base}/item/${id}.png` }
    case 'summoner-spells':
      return { icon: `${base}/spell/${id}.png` }
    case 'runes':
      return typeof facts.Icon === 'string' ? { icon: `${CDN}/cdn/img/${facts.Icon}` } : {}
    default:
      return {}
  }
}

/** Ability icon (`img/spell` or `img/passive`) from the image file named in the facts. */
export function abilityIcon(version: string, file: unknown, passive = false): string | undefined {
  if (!ENABLED || typeof file !== 'string' || !file) return undefined
  return `${CDN}/cdn/${version}/img/${passive ? 'passive' : 'spell'}/${file}`
}

/** Loading-screen art of a skin; chromas have none (Riot docs). */
export function skinArt(id: string, num: string): string | undefined {
  return ENABLED ? `${CDN}/cdn/img/champion/loading/${id}_${num}.jpg` : undefined
}

export function itemIcon(version: string, id: string, mode = ''): string | undefined {
  return ENABLED
    ? `${CDN}/cdn/${version}/img/${mode ? `mode/${mode}/` : ''}item/${id}.png`
    : undefined
}

export function useDataDragon() {
  if (ENABLED && !loading) {
    loading = loadIndex().catch(() => {
      // Offline or blocked CDN: the UI keeps wiki names and monograms.
    })
  }

  /** Wiki champion ids are Data Dragon ids ("MonkeyKing"), so lookups are direct. */
  function infoFor(id: string): DragonChampion | undefined {
    return index.value?.champions.get(id.toLowerCase())
  }

  function portraitFor(id: string): string | undefined {
    const current = index.value
    if (!current?.champions.has(id.toLowerCase())) return undefined
    return `${CDN}/cdn/${current.version}/img/champion/${id}.png`
  }

  return { infoFor, portraitFor }
}
