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

/** `GET /api/champions` → Data Dragon champion ids with a catalog page. */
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
  /** Heading or scope inside the source page (e.g. "Short summary", "ARAM"). */
  section?: string | null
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

export type PageKind = 'fact' | 'history' | 'patch' | 'index' | 'other'

/** Data mode of catalog data: "" = base data files, "classic" = League Classic files. */
export type DataMode = '' | 'classic'

export interface WikiPageRef {
  /** Wiki-relative path, passed to `/api/wiki/{page}`. */
  slug: string
  title: string
  kind: PageKind
  /** Group key: catalog kind ("champions", "items"…) or "patches". */
  group?: string
  /** Catalog entity id, for catalog pages and their patch-history sub-pages. */
  id?: string
  /** Data mode of catalog pages under `facts/classic/`. */
  mode?: DataMode
  /** Game patch for patch notes; Data Dragon version only for legacy per-version paths. */
  version?: string
  locale?: string
}

export interface WikiIndex {
  pages: WikiPageRef[]
}

export interface Champion {
  id: string
  name: string
  title?: string
  tags: string[]
  /** Canonical wiki page of the champion (live Data Dragon data). */
  page?: string
}

export interface SearchHit {
  slug: string
  title: string
  section?: string
  snippet: string
  score: number
  /** Data Dragon version, only for legacy per-version catalog paths. */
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
  event: 'introduced' | 'changed' | 'removed' | 'mentioned' | 'current' | 'superseded'
  path: string | null
  published_at: string | null
  changes: FieldChange[]
  notes: NoteGroup[]
}

export interface HistoryTrack {
  /** "ddragon" | "patch_notes" | "game_data" | "lore"; unknown sources render generically. */
  source: string
  /** Versions or patches checked, oldest first. */
  coverage: string[]
  /** Newest first. */
  entries: HistoryEntry[]
}

export interface EntityMedia {
  /** "communitydragon" (game client art) or "ddragon". */
  source?: string
  patch?: string
  icon?: string | null
  /** Item icon from the game client, used when the Data Dragon one is missing. */
  fallback_icon?: string | null
  splash?: string
  /** Skin number of the splash (League Classic variants use their "Classic …" skin). */
  splash_skin?: string
  skins?: Record<
    string,
    { name?: string; splash?: string | null; loading?: string | null; tile?: string | null }
  >
  /** Ability icons by slot (P, Q, W, E, R). */
  abilities?: Record<string, string>
}

export interface Entity {
  kind: EntityKind
  id: string
  name: string
  locale: string
  mode?: DataMode
  /** "Standard" or "League Classic". */
  game_mode?: string
  /** Game modes listing this exact entry (summoners-rift, aram, arena, league-classic). */
  game_modes?: string[]
  current: {
    /** Data Dragon version of `facts`: the live one when the entity exists in it. */
    version: string
    latest_catalog: string
    /** Data Dragon version live on `realm` (latest import when that version is missing). */
    live_version?: string | null
    realm?: string | null
    path: string
    /** CommunityDragon patch whose game data filled the ability values. */
    game_patch?: string | null
    media?: EntityMedia
    facts: Record<string, unknown>
  }
  history: HistoryTrack[]
}

/* ---------- Game modes (`GET /api/modes`) ---------- */

export interface ModeEntity {
  id: string
  name: string
  mode: DataMode
  /** Wiki page path of the entity. */
  path: string
}

export interface GameModeTree {
  /** "summoners-rift", "aram", "arena", "league-classic" or "other". */
  id: string
  name: string
  map_id: string
  groups: Partial<Record<EntityKind, ModeEntity[]>>
}
