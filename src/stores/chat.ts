import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

import { ApiError } from '@/api/client'
import { continueConversation, getConversation, startConversation } from '@/api/conversations'
import { QUESTION_MAX_LENGTH, type Message } from '@/api/types'
import { toMessage } from '@/composables/useResource'
import { useConversationsStore } from './conversations'

export interface ChatMessage extends Message {
  /** Not stored on the server (optimistic question or failed answer). */
  local?: boolean
  /** On a failed assistant message: why, and the question to retry. */
  error?: string
  retryQuestion?: string
}

const localId = () => `local-${crypto.randomUUID()}`
const now = () => new Date().toISOString()

/** The conversation currently shown in the chat view. */
export const useChatStore = defineStore('chat', () => {
  const conversations = useConversationsStore()

  const conversationId = shallowRef<string | null>(null)
  const messages = ref<ChatMessage[]>([])
  const draft = shallowRef('')
  const opening = shallowRef(false)
  const openError = shallowRef<string | null>(null)

  /** Changes whenever the visible thread changes; stale answers are not applied. */
  const session = shallowRef(0)
  const pendingSession = shallowRef<number | null>(null)
  let controller: AbortController | null = null

  const pending = computed(() => pendingSession.value !== null)
  const thinking = computed(() => pendingSession.value === session.value)
  const isEmpty = computed(() => messages.value.length === 0)
  const title = computed(
    () => conversations.items.find((item) => item.id === conversationId.value)?.title ?? null,
  )

  function startNew() {
    session.value++
    conversationId.value = null
    messages.value = []
    openError.value = null
    opening.value = false
  }

  async function open(id: string) {
    if (id === conversationId.value && !openError.value) return
    session.value++
    const current = session.value
    conversationId.value = id
    messages.value = []
    openError.value = null
    opening.value = true
    try {
      const conversation = await getConversation(id)
      if (current !== session.value) return
      messages.value = conversation.messages
    } catch (reason) {
      if (current !== session.value) return
      openError.value =
        reason instanceof ApiError && reason.status === 404
          ? 'Questa conversazione non esiste più.'
          : toMessage(reason)
    } finally {
      if (current === session.value) opening.value = false
    }
  }

  /** Asks the question; resolves to the conversation id once the turn is stored. */
  async function ask(question: string): Promise<string | null> {
    const current = session.value
    const targetId = conversationId.value
    const optimistic: ChatMessage = {
      id: localId(),
      role: 'user',
      content: question,
      sources: [],
      created_at: now(),
      local: true,
    }
    messages.value.push(optimistic)
    controller = new AbortController()
    pendingSession.value = current
    try {
      const turn = targetId
        ? await continueConversation(targetId, { question }, controller.signal)
        : await startConversation({ question }, controller.signal)
      conversations.upsert(turn.conversation)
      if (current === session.value) {
        messages.value = [...messages.value.filter((m) => m.id !== optimistic.id), ...turn.messages]
        conversationId.value = turn.conversation.id
      }
      return turn.conversation.id
    } catch (reason) {
      if (current === session.value && !(reason instanceof ApiError && reason.kind === 'aborted')) {
        messages.value.push({
          id: localId(),
          role: 'assistant',
          content: '',
          sources: [],
          created_at: now(),
          local: true,
          error: toMessage(reason),
          retryQuestion: question,
        })
      } else if (current === session.value) {
        messages.value = messages.value.filter((m) => m.id !== optimistic.id)
        draft.value ||= question
      }
      return null
    } finally {
      pendingSession.value = null
      controller = null
    }
  }

  /** Sends the draft (or `text`). Returns false when the question is rejected locally. */
  function send(text: string = draft.value): Promise<string | null> | false {
    const question = text.trim()
    if (!question || question.length > QUESTION_MAX_LENGTH || pending.value || openError.value) {
      return false
    }
    draft.value = ''
    return ask(question)
  }

  /** Drops a failed exchange (never stored server-side) and asks again. */
  function retry(failedId: string) {
    const failed = messages.value.find((m) => m.id === failedId)
    if (!failed?.retryQuestion || pending.value) return false
    const index = messages.value.indexOf(failed)
    messages.value.splice(index - 1, 2)
    return ask(failed.retryQuestion)
  }

  /** Stops waiting; the server may still complete and store the turn. */
  function cancel() {
    controller?.abort()
  }

  function prefill(text: string) {
    draft.value = text
  }

  return {
    conversationId,
    messages,
    draft,
    opening,
    openError,
    pending,
    thinking,
    isEmpty,
    title,
    startNew,
    open,
    send,
    retry,
    cancel,
    prefill,
  }
})
