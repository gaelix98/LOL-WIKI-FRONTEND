import { readonly, shallowRef, type DeepReadonly, type Ref } from 'vue'

import { ApiError } from '@/api/client'

export type ResourceStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface Resource<T> {
  data: Readonly<Ref<DeepReadonly<T> | undefined>>
  status: Readonly<Ref<ResourceStatus>>
  error: Readonly<Ref<string | null>>
  /** Loads once; pass `force` to refetch. Concurrent calls share one request. */
  load: (force?: boolean) => Promise<void>
}

export function toMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Si è verificato un errore inatteso.'
}

/** Cached, de-duplicated async loader for read-only collections. */
export function useResource<T>(fetcher: (signal: AbortSignal) => Promise<T>): Resource<T> {
  const data = shallowRef<T>()
  const status = shallowRef<ResourceStatus>('idle')
  const error = shallowRef<string | null>(null)
  let inflight: Promise<void> | null = null

  function load(force = false): Promise<void> {
    if (inflight) return inflight
    if (!force && status.value === 'ready') return Promise.resolve()

    const controller = new AbortController()
    status.value = 'loading'
    error.value = null
    inflight = fetcher(controller.signal)
      .then((result) => {
        data.value = result
        status.value = 'ready'
      })
      .catch((reason: unknown) => {
        error.value = toMessage(reason)
        status.value = 'error'
      })
      .finally(() => {
        inflight = null
      })
    return inflight
  }

  return {
    data: readonly(data) as Resource<T>['data'],
    status: readonly(status),
    error: readonly(error),
    load,
  }
}
