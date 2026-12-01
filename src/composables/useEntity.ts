import { shallowReadonly, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue'

import { getEntity } from '@/api/entities'
import type { DataMode, Entity, EntityKind } from '@/api/types'
import { ApiError } from '@/api/client'
import { toMessage } from './useResource'

/** Loads an entity profile, refetching (and cancelling) when kind/id/mode change. */
export function useEntity(
  kind: MaybeRefOrGetter<EntityKind | undefined>,
  id: MaybeRefOrGetter<string>,
  mode: MaybeRefOrGetter<DataMode> = '',
) {
  const entity = shallowRef<Entity | null>(null)
  const loading = shallowRef(false)
  const error = shallowRef<string | null>(null)
  const attempt = shallowRef(0)

  watch(
    [() => toValue(kind), () => toValue(id), () => toValue(mode), attempt],
    async ([currentKind, currentId, currentMode], _previous, onCleanup) => {
      const controller = new AbortController()
      onCleanup(() => controller.abort())
      entity.value = null
      error.value = null
      if (!currentKind) {
        error.value = 'Tipo di scheda sconosciuto.'
        return
      }
      loading.value = true
      try {
        entity.value = await getEntity(currentKind, currentId, currentMode, controller.signal)
      } catch (reason) {
        if (controller.signal.aborted) return
        error.value =
          reason instanceof ApiError && reason.status === 404
            ? 'Questa voce non esiste nel catalogo importato.'
            : toMessage(reason)
      } finally {
        if (!controller.signal.aborted) loading.value = false
      }
    },
    { immediate: true },
  )

  return {
    entity: shallowReadonly(entity),
    loading: shallowReadonly(loading),
    error: shallowReadonly(error),
    reload: () => attempt.value++,
  }
}
