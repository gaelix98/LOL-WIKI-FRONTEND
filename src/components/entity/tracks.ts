import type { HistoryTrack } from '@/api/types'
import { prettifySlug } from '@/api/normalize'

interface TrackMeta {
  label: string
  /** Tab order: lower first. */
  order: number
  heading: (version: string) => string
  describe: (first?: string, last?: string) => string
  empty: (first?: string, last?: string) => string
}

const range = (first?: string, last?: string) =>
  first && last && first !== last ? `${first}–${last}` : (last ?? '')

/** Known history sources. Unknown ones (e.g. a future "lore") fall back to `genericMeta`. */
const TRACKS: Record<string, TrackMeta> = {
  patch_notes: {
    label: 'Note delle patch',
    order: 0,
    heading: (version) => `Patch ${version}`,
    describe: (first, last) =>
      `Menzioni nelle note delle patch ${range(first, last)}, riassunte dalle note ufficiali Riot. ` +
      "L'assenza di una menzione non prova che non ci siano state modifiche.",
    empty: (first, last) => `Nessuna menzione nelle note delle patch ${range(first, last)}.`,
  },
  ddragon: {
    label: 'Dati Data Dragon',
    order: 1,
    heading: (version) => `Data Dragon ${version}`,
    describe: (first, last) =>
      `Differenze calcolate automaticamente tra le versioni Data Dragon importate (${range(first, last)}). ` +
      'Numeri e testi sono quelli ufficiali; le versioni Data Dragon non coincidono con la numerazione delle patch.',
    empty: (first, last) => `Nessuna differenza nei dati tra le versioni ${range(first, last)}.`,
  },
  game_data: {
    label: 'Valori abilità',
    order: 2,
    heading: (version) => `Patch di gioco ${version} (CommunityDragon)`,
    describe: (first, last) =>
      `Valori delle abilità dai dati di gioco (CommunityDragon) confrontati tra le patch importate (${range(first, last)}).`,
    empty: (first, last) =>
      first
        ? `Nessuna variazione dei valori tra le patch ${range(first, last)}.`
        : 'Dati di gioco non importati: esegui lolwiki sync-game-data.',
  },
  lore: {
    label: 'Lore e canon',
    order: 3,
    heading: (version) => `Lore al ${version}`,
    describe: (first, last) =>
      `Documenti di lore con il loro stato di canonicità (${range(first, last)}). ` +
      'Quando esce una versione più recente sullo stesso soggetto, fa fede la nuova e la precedente risulta retconnata.',
    empty: () => 'Lore non importato: esegui lolwiki sync-lore e lolwiki build-lore.',
  },
}

function genericMeta(source: string): TrackMeta {
  return {
    label: prettifySlug(source),
    order: 10,
    heading: (version) => version,
    describe: (first, last) => `Storico da “${prettifySlug(source)}” (${range(first, last)}).`,
    empty: () => 'Nessuna voce registrata.',
  }
}

export function trackMeta(source: string): TrackMeta {
  return TRACKS[source] ?? genericMeta(source)
}

export function entryHeading(source: string, version: string): string {
  return trackMeta(source).heading(version)
}

export function sortTracks(tracks: readonly HistoryTrack[]): HistoryTrack[] {
  return [...tracks].sort((a, b) => trackMeta(a.source).order - trackMeta(b.source).order)
}
