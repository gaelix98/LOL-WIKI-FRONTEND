import { request } from './client'
import type { Entity, EntityKind } from './types'

/** `GET /api/entities/{kind}/{id}` — current facts plus history tracks. */
export async function getEntity(
  kind: EntityKind,
  id: string,
  signal?: AbortSignal,
): Promise<Entity> {
  return (await request(`/api/entities/${kind}/${encodeURIComponent(id)}`, { signal })) as Entity
}
