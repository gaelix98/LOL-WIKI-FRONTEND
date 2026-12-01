import { request } from './client'
import type { DataMode, Entity, EntityKind, GameModeTree } from './types'

/** `GET /api/entities/{kind}/{id}?mode=` — current facts plus history tracks. */
export async function getEntity(
  kind: EntityKind,
  id: string,
  mode: DataMode = '',
  signal?: AbortSignal,
): Promise<Entity> {
  return (await request(`/api/entities/${kind}/${encodeURIComponent(id)}`, {
    signal,
    ...(mode ? { query: { mode } } : {}),
  })) as Entity
}

/** `GET /api/modes` — game mode → champions / items / runes / summoner spells. */
export async function getModes(signal?: AbortSignal): Promise<GameModeTree[]> {
  return (await request('/api/modes', { signal })) as GameModeTree[]
}
