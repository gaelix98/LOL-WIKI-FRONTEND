import { defineStore } from 'pinia'
import { readonly, ref, shallowRef } from 'vue'

import { deleteConversation, listConversations, renameConversation } from '@/api/conversations'
import type { ConversationSummary } from '@/api/types'
import { toMessage, type ResourceStatus } from '@/composables/useResource'

const PAGE_SIZE = 100

const byRecency = (a: ConversationSummary, b: ConversationSummary) =>
  b.updated_at.localeCompare(a.updated_at)

/** Conversation history (server-side, DuckDB) shown in the history drawer. */
export const useConversationsStore = defineStore('conversations', () => {
  const items = ref<ConversationSummary[]>([])
  const status = shallowRef<ResourceStatus>('idle')
  const error = shallowRef<string | null>(null)
  let controller: AbortController | null = null

  async function load(query = '') {
    controller?.abort()
    const current = (controller = new AbortController())
    status.value = 'loading'
    error.value = null
    try {
      items.value = await listConversations({ limit: PAGE_SIZE, q: query }, current.signal)
      status.value = 'ready'
    } catch (reason) {
      if (current.signal.aborted) return
      error.value = toMessage(reason)
      status.value = 'error'
    }
  }

  /** Inserts or refreshes a conversation after a chat turn. */
  function upsert(summary: ConversationSummary) {
    items.value = [summary, ...items.value.filter((item) => item.id !== summary.id)].sort(byRecency)
  }

  async function rename(id: string, title: string) {
    const summary = await renameConversation(id, { title })
    items.value = items.value.map((item) => (item.id === id ? summary : item))
    return summary
  }

  async function remove(id: string) {
    await deleteConversation(id)
    items.value = items.value.filter((item) => item.id !== id)
  }

  return { items: readonly(items), status, error, load, upsert, rename, remove }
})
