import { request } from './client'
import type { Conversation, ConversationSummary, Question, Rename, Turn } from './types'

/** LLM answers usually take a few seconds; allow for slow models. */
const ANSWER_TIMEOUT_MS = 120_000
const base = '/api/conversations'
const one = (id: string) => `${base}/${encodeURIComponent(id)}`

/** `GET /api/conversations` — most recently updated first. */
export async function listConversations(
  options: { limit?: number; offset?: number; q?: string } = {},
  signal?: AbortSignal,
): Promise<ConversationSummary[]> {
  const query: Record<string, string> = {}
  if (options.limit) query.limit = String(options.limit)
  if (options.offset) query.offset = String(options.offset)
  if (options.q?.trim()) query.q = options.q.trim()
  return (await request(base, { query, signal })) as ConversationSummary[]
}

/** `GET /api/conversations/{id}` */
export async function getConversation(id: string, signal?: AbortSignal): Promise<Conversation> {
  return (await request(one(id), { signal })) as Conversation
}

/** `POST /api/conversations` — asks the first question and creates the conversation. */
export async function startConversation(body: Question, signal?: AbortSignal): Promise<Turn> {
  return (await request(base, {
    method: 'POST',
    body,
    signal,
    timeoutMs: ANSWER_TIMEOUT_MS,
  })) as Turn
}

/** `POST /api/conversations/{id}/messages` — follow-up with server-side history. */
export async function continueConversation(
  id: string,
  body: Question,
  signal?: AbortSignal,
): Promise<Turn> {
  return (await request(`${one(id)}/messages`, {
    method: 'POST',
    body,
    signal,
    timeoutMs: ANSWER_TIMEOUT_MS,
  })) as Turn
}

/** `PATCH /api/conversations/{id}` */
export async function renameConversation(id: string, body: Rename): Promise<ConversationSummary> {
  return (await request(one(id), { method: 'PATCH', body })) as ConversationSummary
}

/** `DELETE /api/conversations/{id}` → 204 */
export async function deleteConversation(id: string): Promise<void> {
  await request(one(id), { method: 'DELETE' })
}
