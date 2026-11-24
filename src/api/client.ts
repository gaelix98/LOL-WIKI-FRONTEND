import type { HTTPValidationError } from './types'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
const DEFAULT_TIMEOUT_MS = 30_000

export type ApiErrorKind = 'network' | 'timeout' | 'aborted' | 'validation' | 'http'

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  query?: Record<string, string>
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
  accept?: 'json' | 'text'
}

function buildUrl(path: string, query?: Record<string, string>): string {
  const qs = query ? `?${new URLSearchParams(query).toString()}` : ''
  return `${BASE_URL}${path}${qs}`
}

function describeValidation(payload: HTTPValidationError): string {
  const first = payload.detail?.[0]
  if (!first) return 'La richiesta non è valida.'
  const field = first.loc.filter((part) => part !== 'body' && part !== 'query').join('.')
  return field ? `${field}: ${first.msg}` : first.msg
}

function describeStatus(status: number): string {
  if (status === 404) return 'La risorsa richiesta non esiste (o è stata eliminata).'
  if (status === 429) return 'Troppe richieste in poco tempo. Attendi qualche secondo e riprova.'
  if (status >= 502 && status <= 504) {
    return `Il backend non risponde (errore ${status}). Controlla che sia attivo e riprova.`
  }
  if (status >= 500) return `Il server ha restituito un errore (${status}). Riprova tra poco.`
  return `Richiesta rifiutata dal server (errore ${status}).`
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json()
    if (payload && typeof payload === 'object' && 'detail' in payload) {
      const { detail } = payload as { detail: unknown }
      if (typeof detail === 'string') return detail
      if (Array.isArray(detail)) return describeValidation(payload as HTTPValidationError)
    }
  } catch {
    // Non-JSON error body: fall through to a status-based message.
  }
  return describeStatus(response.status)
}

/**
 * Thin fetch wrapper: timeouts, caller cancellation and typed errors.
 * Returns `unknown` on purpose — callers must normalize the payload.
 */
export async function request(path: string, options: RequestOptions = {}): Promise<unknown> {
  const {
    method = 'GET',
    query,
    body,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    accept = 'json',
  } = options

  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      signal: combined,
      headers: {
        Accept: accept === 'json' ? 'application/json' : 'text/html',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    if (signal?.aborted) throw new ApiError('aborted', 'Richiesta annullata.')
    if (timeoutSignal.aborted) {
      throw new ApiError('timeout', 'Il server non ha risposto in tempo. Riprova tra poco.')
    }
    throw new ApiError(
      'network',
      'Impossibile raggiungere il server. Controlla che il backend sia attivo.',
    )
  }

  if (!response.ok) {
    const message = await readErrorMessage(response)
    throw new ApiError(response.status === 422 ? 'validation' : 'http', message, response.status)
  }

  if (response.status === 204) return undefined
  if (accept === 'text') return response.text()

  const contentType = response.headers.get('content-type') ?? ''
  return contentType.includes('application/json') ? response.json() : response.text()
}
