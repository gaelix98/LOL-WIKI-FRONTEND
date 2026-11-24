import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { flushPromises } from '@vue/test-utils'

import { ApiError } from '@/api/client'
import * as api from '@/api/conversations'
import type { Turn } from '@/api/types'
import { useChatStore } from '../chat'
import { useConversationsStore } from '../conversations'

const turn = (
  id: string,
  question: string,
  answer: string,
  updated = '2026-11-24T10:00:00Z',
): Turn => ({
  conversation: { id, title: question, created_at: updated, updated_at: updated, message_count: 2 },
  messages: [
    { id: `${id}-q`, role: 'user', content: question, sources: [], created_at: updated },
    {
      id: `${id}-a`,
      role: 'assistant',
      content: answer,
      sources: [{ number: 1, path: 'facts/16.23.1/en_US/champions/Ahri.md' }],
      created_at: updated,
    },
  ],
})

describe('chat store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('starts a conversation, then continues it with the stored id', async () => {
    const start = vi
      .spyOn(api, 'startConversation')
      .mockResolvedValue(turn('c1', 'Range di Ahri?', '550 [1]'))
    const follow = vi
      .spyOn(api, 'continueConversation')
      .mockResolvedValue(turn('c1', 'E il cooldown?', '140 s [1]', '2026-11-24T10:01:00Z'))
    const chat = useChatStore()
    const history = useConversationsStore()

    const pending = chat.send('  Range di Ahri?  ')
    expect(chat.thinking).toBe(true)
    expect(chat.messages.map((m) => [m.role, m.local])).toEqual([['user', true]])
    expect(await pending).toBe('c1')

    expect(start).toHaveBeenCalledWith({ question: 'Range di Ahri?' }, expect.any(AbortSignal))
    expect(chat.conversationId).toBe('c1')
    expect(chat.messages.map((m) => m.id)).toEqual(['c1-q', 'c1-a'])
    expect(history.items.map((c) => c.id)).toEqual(['c1'])

    await chat.send('E il cooldown?')
    expect(follow).toHaveBeenCalledWith(
      'c1',
      { question: 'E il cooldown?' },
      expect.any(AbortSignal),
    )
    expect(chat.messages).toHaveLength(4)
    expect(history.items).toHaveLength(1)
  })

  it('rejects empty and over-limit questions locally', () => {
    const chat = useChatStore()
    expect(chat.send('   ')).toBe(false)
    expect(chat.send('x'.repeat(2001))).toBe(false)
    expect(chat.messages).toHaveLength(0)
  })

  it('shows failures without persisting them and retries the same question', async () => {
    const start = vi
      .spyOn(api, 'startConversation')
      .mockRejectedValueOnce(new ApiError('http', 'Gemini returned HTTP 429', 503))
      .mockResolvedValueOnce(turn('c2', 'Domanda', 'Ok'))
    const chat = useChatStore()

    await chat.send('Domanda')
    const failed = chat.messages[1]!
    expect(failed.error).toBe('Gemini returned HTTP 429')
    expect(chat.conversationId).toBeNull()

    await chat.retry(failed.id)
    expect(start).toHaveBeenCalledTimes(2)
    expect(chat.messages.map((m) => m.content)).toEqual(['Domanda', 'Ok'])
  })

  it('does not apply an answer to a thread the user has left', async () => {
    let resolve!: (value: Turn) => void
    vi.spyOn(api, 'startConversation').mockReturnValue(new Promise((r) => (resolve = r)))
    const chat = useChatStore()
    const history = useConversationsStore()

    const pending = chat.send('Prima domanda')
    chat.startNew()
    resolve(turn('c3', 'Prima domanda', 'Risposta'))
    await pending
    await flushPromises()

    expect(chat.messages).toHaveLength(0)
    expect(chat.conversationId).toBeNull()
    expect(history.items.map((c) => c.id)).toEqual(['c3']) // still listed in the history
  })

  it('loads an existing conversation and reports missing ones', async () => {
    vi.spyOn(api, 'getConversation')
      .mockResolvedValueOnce({
        ...turn('c4', 'Q', 'A').conversation,
        messages: turn('c4', 'Q', 'A').messages,
      })
      .mockRejectedValueOnce(new ApiError('http', 'Not found', 404))
    const chat = useChatStore()

    await chat.open('c4')
    expect(chat.messages).toHaveLength(2)

    await chat.open('gone')
    expect(chat.openError).toBe('Questa conversazione non esiste più.')
    expect(chat.send('Ciao')).toBe(false)
  })
})
