/**
 * Contract types for the LoL Knowledge Wiki backend (`lol-wiki-be`, see `openapi.json`).
 * Raw `*Response` types mirror the payloads; the other interfaces are UI models.
 */

/* ---------- Request bodies & errors (from the OpenAPI schemas) ---------- */

export interface Question {
  /** 1..2000 chars */
  question: string
}

export interface Rename {
  /** 1..200 chars, not blank */
  title: string
}

export interface ValidationError {
  loc: Array<string | number>
  msg: string
  type: string
  input?: unknown
  ctx?: Record<string, unknown>
}

export interface HTTPValidationError {
  detail?: ValidationError[]
}

export const QUESTION_MIN_LENGTH = 1
export const QUESTION_MAX_LENGTH = 2000
export const SEARCH_MAX_LENGTH = 500
export const TITLE_MAX_LENGTH = 200

/* ---------- Raw responses ---------- */

/** `GET /api/wiki` → wiki-relative Markdown paths. */
export type WikiIndexResponse = string[]

/** `GET /api/champions` → Data Dragon champion ids of the latest version. */
export type ChampionsResponse = string[]

/** `GET /api/search` */
export interface SearchHitResponse {
  path: string
  /** "Title / Section / Subsection" */
  heading: string
  text: string
  score: number
}

/** A numbered evidence record cited inline as `[n]` in the answer. */
export interface Source {
  number: number
  path: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources: Source[]
  created_at: string
}

export interface ConversationSummary {
  id: string
  title: string
  created_at: string
  updated_at: string
  message_count: number
}

export interface Conversation extends ConversationSummary {
  messages: Message[]
}

/** `POST /api/conversations` and `POST /api/conversations/{id}/messages` */
export interface Turn {
  conversation: ConversationSummary
  messages: Message[]
}

/* ---------- UI models ---------- */

export type PageKind = 'fact' | 'patch' | 'index' | 'other'

export interface WikiPageRef {
  /** Wiki-relative path, passed to `/api/wiki/{page}`. */
  slug: string
  title: string
  kind: PageKind
  /** Group key: catalog kind ("champions", "items"…) or "patches". */
  group?: string
  /** Data Dragon version for catalog facts, game patch for patch notes. */
  version?: string
  locale?: string
}

export interface WikiIndex {
  pages: WikiPageRef[]
  latestVersion: string | null
  locale: string | null
}

export interface Champion {
  id: string
  name: string
  title?: string
  tags: string[]
  /** Wiki page of the champion in the latest Data Dragon version. */
  page?: string
}

export interface SearchHit {
  slug: string
  title: string
  section?: string
  snippet: string
  score: number
  /** Data Dragon version, for catalog facts only. */
  version?: string
}

/* ---------- Entity profiles (`GET /api/entities/{kind}/{id}`) ---------- */

export type EntityKind = 'champions' | 'items' | 'runes' | 'summoner-spells'

export interface FieldChange {
  /** Flattened facts path, e.g. "W / Cooldown". */
  field: string
  change: 'changed' | 'added' | 'removed'
  before: unknown
  after: unknown
}

export interface NoteGroup {
  /** Game mode or section. */
  group: string
  items: Array<{ context: string | null; text: string }>
}

export interface HistoryEntry {
  /** Data Dragon version or game patch, depending on the track. */
  version: string
  event: 'introduced' | 'changed' | 'removed' | 'mentioned'
  path: string | null
  published_at: string | null
  changes: FieldChange[]
  notes: NoteGroup[]
}

export interface HistoryTrack {
  /** "ddragon" | "patch_notes"; future sources (e.g. "lore") render generically. */
  source: string
  /** Versions or patches checked, oldest first. */
  coverage: string[]
  /** Newest first. */
  entries: HistoryEntry[]
}

export interface Entity {
  kind: EntityKind
  id: string
  name: string
  locale: string
  current: {
    version: string
    latest_catalog: string
    path: string
    facts: Record<string, unknown>
  }
  history: HistoryTrack[]
}
