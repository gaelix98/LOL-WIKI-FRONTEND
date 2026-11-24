import { request } from './client'
import { normalizeSearch, normalizeWikiIndex } from './normalize'
import type {
  ChampionsResponse,
  SearchHit,
  SearchHitResponse,
  WikiIndex,
  WikiIndexResponse,
} from './types'

/** Encodes each path segment but keeps "/" so `{page:path}` routes match. */
const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/')

/** `GET /api/wiki` */
export async function listWikiPages(signal?: AbortSignal): Promise<WikiIndex> {
  return normalizeWikiIndex((await request('/api/wiki', { signal })) as WikiIndexResponse)
}

/** `GET /api/wiki/{page}` → sanitized later; returns raw HTML. */
export async function readWikiPage(page: string, signal?: AbortSignal): Promise<string> {
  return String((await request(`/api/wiki/${encodePath(page)}`, { signal, accept: 'text' })) ?? '')
}

/** `GET /api/champions` → Data Dragon ids. */
export async function listChampionIds(signal?: AbortSignal): Promise<ChampionsResponse> {
  return (await request('/api/champions', { signal })) as ChampionsResponse
}

/** `GET /api/search?q=` (1..500 chars) */
export async function searchWiki(q: string, signal?: AbortSignal): Promise<SearchHit[]> {
  const hits = (await request('/api/search', { query: { q }, signal })) as SearchHitResponse[]
  return normalizeSearch(hits)
}
