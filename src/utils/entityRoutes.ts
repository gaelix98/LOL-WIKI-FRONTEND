import type { RouteLocationRaw } from 'vue-router'

import { canonicalWikiPath, parseWikiPath } from '@/api/normalize'
import type { DataMode, EntityKind } from '@/api/types'

/** Query parameter selecting League Classic data (its items reuse the standard IDs). */
export const MODE_QUERY = 'modalita'

/** Italian URL segment ↔ API kind. */
export const KIND_SLUGS: Record<EntityKind, string> = {
  champions: 'campioni',
  items: 'oggetti',
  runes: 'rune',
  'summoner-spells': 'incantesimi',
}

export const KIND_LABELS: Record<EntityKind, string> = {
  champions: 'Campione',
  items: 'Oggetto',
  runes: 'Runa',
  'summoner-spells': "Incantesimo dell'evocatore",
}

const BY_SLUG = Object.fromEntries(
  Object.entries(KIND_SLUGS).map(([kind, slug]) => [slug, kind]),
) as Record<string, EntityKind>

export const ENTITY_SLUG_PATTERN = Object.values(KIND_SLUGS).join('|')

export function kindFromSlug(slug: string): EntityKind | undefined {
  return BY_SLUG[slug]
}

export function isEntityKind(value: string | undefined): value is EntityKind {
  return !!value && value in KIND_SLUGS
}

export function entityRoute(kind: EntityKind, id: string, mode: DataMode = ''): RouteLocationRaw {
  return {
    name: 'entity',
    params: { kind: KIND_SLUGS[kind], id },
    ...(mode ? { query: { [MODE_QUERY]: mode } } : {}),
  }
}

export function modeFromQuery(value: unknown): DataMode {
  return value === 'classic' ? 'classic' : ''
}

/** Wiki page of an entity: `facts/[classic/]<kind>/<id>.md`. */
export function entityPagePath(kind: EntityKind, id: string, mode: DataMode = ''): string {
  return `facts/${mode ? `${mode}/` : ''}${kind}/${id}.md`
}

export interface EntityRef {
  kind: EntityKind
  id: string
  mode: DataMode
}

/**
 * Where a wiki path should open: catalog pages open the entity profile (live state + history),
 * including citations of the legacy per-version layout whose pages were merged into one;
 * anything else (patch notes, patch-history sub-pages…) opens the raw page reader.
 * Item, rune and summoner spell pages are named after their name (`facts/items/cloak-of-agility.md`),
 * so `resolve` maps such paths to their entity; ID-based paths are parsed directly.
 */
export function routeForPath(
  path: string,
  resolve?: (path: string) => EntityRef | undefined,
): RouteLocationRaw {
  const [rawPath = '', fragment] = path.split('#', 2)
  const hash = fragment ? `#${fragment}` : undefined
  const known = resolve?.(rawPath)
  if (known) return entityRoute(known.kind, known.id, known.mode)
  const ref = parseWikiPath(rawPath)
  if (ref.kind === 'fact' && ref.id && isEntityKind(ref.group)) {
    return entityRoute(ref.group, ref.id, ref.mode ?? '')
  }
  return { name: 'wiki', params: { page: canonicalWikiPath(rawPath) }, ...(hash ? { hash } : {}) }
}
