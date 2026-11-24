import type { RouteLocationRaw } from 'vue-router'

import { parseWikiPath } from '@/api/normalize'
import type { EntityKind } from '@/api/types'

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

export function entityRoute(kind: EntityKind, id: string): RouteLocationRaw {
  return { name: 'entity', params: { kind: KIND_SLUGS[kind], id } }
}

/**
 * Where a wiki path should open: catalog facts of the latest version open the entity
 * profile (current state + history); anything else, including the exact older-version
 * evidence cited by answers, opens the raw page reader.
 */
export function routeForPath(path: string, latestVersion: string | null): RouteLocationRaw {
  const ref = parseWikiPath(path)
  if (ref.kind === 'fact' && ref.version === latestVersion && isEntityKind(ref.group)) {
    return entityRoute(ref.group, path.split('/').pop()!.replace(/\.md$/, ''))
  }
  return { name: 'wiki', params: { page: path } }
}
