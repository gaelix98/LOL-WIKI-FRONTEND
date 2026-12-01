import { defineStore } from 'pinia'
import { computed } from 'vue'

import { getModes } from '@/api/entities'
import type { DataMode, EntityKind, GameModeTree, ModeEntity } from '@/api/types'
import { useResource } from '@/composables/useResource'
import type { EntityRef } from '@/utils/entityRoutes'

/** Italian labels of the game modes returned by `/api/modes`. */
export const MODE_LABELS: Record<string, string> = {
  'summoners-rift': 'Landa degli evocatori',
  aram: 'ARAM (Abisso ululante)',
  arena: 'Arena',
  'league-classic': 'League Classic',
  other: 'Altri oggetti (nessuna modalità)',
}

export const KIND_GROUP_LABELS: Record<EntityKind, string> = {
  champions: 'Campioni',
  items: 'Oggetti',
  runes: 'Rune',
  'summoner-spells': 'Incantesimi',
}

const KIND_ORDER: EntityKind[] = ['champions', 'items', 'runes', 'summoner-spells']

export interface ModeGroup {
  key: string
  kind: EntityKind
  label: string
  items: Array<{ id: string; name: string; path: string }>
}

export interface ModeSection {
  id: string
  label: string
  groups: ModeGroup[]
}

/** Navigation tree: game mode → champions / items / runes / summoner spells. */
export const useModesStore = defineStore('modes', () => {
  const resource = useResource(getModes)

  const sections = computed<ModeSection[]>(() =>
    ((resource.data.value ?? []) as readonly GameModeTree[]).map((mode) => ({
      id: mode.id,
      label: MODE_LABELS[mode.id] ?? mode.name,
      groups: KIND_ORDER.filter((kind) => mode.groups[kind]).map((kind) => ({
        key: `${mode.id}:${kind}`,
        kind,
        label: KIND_GROUP_LABELS[kind],
        items: [...(mode.groups[kind] ?? [])],
      })),
    })),
  )

  /** Display names of catalog pages, e.g. "facts/classic/champions/Jade_Ahri.md" → "Ahri". */
  const titles = computed(() => {
    const map = new Map<string, string>()
    for (const mode of (resource.data.value ?? []) as readonly GameModeTree[]) {
      for (const group of Object.values(mode.groups)) {
        for (const entity of group ?? []) map.set(entity.path, entity.name)
      }
    }
    return map
  })

  /** Wiki path ↔ entity: item, rune and spell pages are named after the entity, not its ID. */
  const index = computed(() => {
    const byPath = new Map<string, EntityRef>()
    const byEntity = new Map<string, string>()
    for (const mode of (resource.data.value ?? []) as readonly GameModeTree[]) {
      for (const [kind, group] of Object.entries(mode.groups) as Array<
        [EntityKind, ModeEntity[]]
      >) {
        for (const entity of group ?? []) {
          byPath.set(entity.path, { kind, id: entity.id, mode: entity.mode })
          byEntity.set(`${entity.mode}|${kind}|${entity.id}`, entity.path)
        }
      }
    }
    return { byPath, byEntity }
  })

  /** Entity of a catalog page (not of its patch-history sub-page, which opens in the reader). */
  function entityAt(path: string): EntityRef | undefined {
    return index.value.byPath.get(path)
  }

  function entityOfHistory(path: string): EntityRef | undefined {
    return index.value.byPath.get(path.replace(/\/patch-history\.md$/, '.md'))
  }

  function pathOf(kind: EntityKind, id: string, mode: DataMode = ''): string | undefined {
    return index.value.byEntity.get(`${mode}|${kind}|${id}`)
  }

  return {
    sections,
    titles,
    entityAt,
    entityOfHistory,
    pathOf,
    status: resource.status,
    error: resource.error,
    load: resource.load,
  }
})
