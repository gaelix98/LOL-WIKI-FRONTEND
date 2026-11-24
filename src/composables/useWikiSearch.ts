import { onScopeDispose, readonly, shallowRef, watch } from 'vue'

import { searchWiki } from '@/api/wiki'
import { SEARCH_MAX_LENGTH, type SearchHit } from '@/api/types'
import { toMessage } from './useResource'

interface UseWikiSearchOptions {
  /** Debounce before hitting `/api/search`. */
  delay?: number
  /** Minimum characters before searching (API accepts >= 1). */
  minLength?: number
}

/** Debounced full-text search over the wiki with request cancellation. */
export function useWikiSearch(options: UseWikiSearchOptions = {}) {
  const { delay = 280, minLength = 2 } = options

  // `null` when cleared through Vuetify's `clearable`.
  const query = shallowRef<string | null>('')
  const hits = shallowRef<SearchHit[]>([])
  const searching = shallowRef(false)
  const error = shallowRef<string | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(query, (value, _previous, onCleanup) => {
    const q = (value ?? '').trim().slice(0, SEARCH_MAX_LENGTH)
    clearTimeout(timer)
    error.value = null

    if (q.length < minLength) {
      hits.value = []
      searching.value = false
      return
    }

    const controller = new AbortController()
    onCleanup(() => controller.abort())
    searching.value = true

    timer = setTimeout(async () => {
      try {
        hits.value = await searchWiki(q, controller.signal)
      } catch (reason) {
        if (!controller.signal.aborted) {
          error.value = toMessage(reason)
          hits.value = []
        }
      } finally {
        if (!controller.signal.aborted) searching.value = false
      }
    }, delay)
  })

  onScopeDispose(() => clearTimeout(timer))

  return {
    query,
    hits: readonly(hits),
    searching: readonly(searching),
    error: readonly(error),
  }
}
