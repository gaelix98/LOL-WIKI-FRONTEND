/** Parsers that turn raw backend payloads into UI models. */
import type {
  ChampionsResponse,
  Champion,
  DataMode,
  SearchHit,
  SearchHitResponse,
  WikiIndex,
  WikiIndexResponse,
  WikiPageRef,
} from './types'

/** Canonical catalog page: `facts/[classic/]<kind>/<id>.md` (live data; classic = League Classic files). */
const FACT_PATH = /^facts\/(?:(classic)\/)?(champions|items|runes|summoner-spells)\/([^/]+)\.md$/
/** Patch-history sub-page of a catalog entity. */
const HISTORY_PATH =
  /^facts\/(?:(classic)\/)?(champions|items|runes|summoner-spells)\/([^/]+)\/patch-history\.md$/
/** Game mode page: `facts/modes/<mode>/index.md`. */
const MODE_PATH = /^facts\/modes\/([\w-]+)\/index\.md$/
/** Pre-2026-11 layout with one copy per Data Dragon version, still cited by old answers. */
const LEGACY_FACT_PATH = /^facts\/(\d+(?:\.\d+)+)\/([a-z]{2}_[A-Z]{2})\/(?:([\w-]+)\/)?([^/]+)\.md$/
const PATCH_PATH = /^knowledge\/patches\/(\d+\.\d+)\.md$/

export const CATALOG_INDEX = 'facts/index.md'

export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (diff) return diff
  }
  return 0
}

/** "AurelionSol" → "Aurelion Sol", "miss-fortune.md" → "Miss Fortune" */
export function prettifySlug(slug: string): string {
  const base = slug.split('/').pop() ?? slug
  return base
    .replace(/\.(md|markdown|html?)$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(^|\s)\p{Ll}/gu, (match) => match.toUpperCase())
}

/**
 * Current location of a wiki page: legacy per-version catalog paths
 * (`facts/16.23.1/en_US/champions/Ahri.md`) now live at `facts/champions/Ahri.md`.
 */
export function canonicalWikiPath(path: string): string {
  const legacy = LEGACY_FACT_PATH.exec(path)
  if (!legacy) return path
  const [, , , group, id] = legacy
  return group ? `facts/${group}/${id}.md` : CATALOG_INDEX
}

export function parseWikiPath(path: string): WikiPageRef {
  const legacy = LEGACY_FACT_PATH.exec(path)
  if (legacy) {
    const [, version, locale, group, id] = legacy as unknown as [
      string,
      string,
      string,
      string,
      string,
    ]
    return group
      ? { slug: path, title: prettifySlug(id), kind: 'fact', group, id, version, locale }
      : { slug: path, title: 'Catalogo Data Dragon', kind: 'index', version, locale }
  }
  if (path === CATALOG_INDEX) return { slug: path, title: 'Catalogo Data Dragon', kind: 'index' }
  const modePage = MODE_PATH.exec(path)
  if (modePage) {
    return { slug: path, title: prettifySlug(modePage[1]!), kind: 'index', group: 'modes' }
  }
  const history = HISTORY_PATH.exec(path)
  if (history) {
    const [, mode, group, id] = history as unknown as [string, DataMode | undefined, string, string]
    return {
      slug: path,
      title: `${prettifySlug(id)} · Cronologia`,
      kind: 'history',
      group,
      id,
      mode: mode ?? '',
    }
  }
  const fact = FACT_PATH.exec(path)
  if (fact) {
    const [, mode, group, id] = fact as unknown as [string, DataMode | undefined, string, string]
    return { slug: path, title: prettifySlug(id), kind: 'fact', group, id, mode: mode ?? '' }
  }
  const patch = PATCH_PATH.exec(path)
  if (patch)
    return {
      slug: path,
      title: `Patch ${patch[1]}`,
      kind: 'patch',
      group: 'patches',
      version: patch[1],
    }
  if (path === 'index.md' || path.endsWith('/index.md')) {
    return { slug: path, title: 'Indice', kind: 'index' }
  }
  return { slug: path, title: prettifySlug(path), kind: 'other' }
}

/**
 * The index lists one page per catalog entity plus patch notes and other pages;
 * patch-history sub-pages stay reachable through links and search.
 */
export function normalizeWikiIndex(paths: Readonly<WikiIndexResponse>): WikiIndex {
  const pages = paths
    .map(parseWikiPath)
    .filter((ref) => ref.kind === 'patch' || ref.kind === 'other' || ref.kind === 'fact')
  return { pages }
}

/** Parses the catalog index page ("- [Bel'Veth](champions/Belveth.md)") into slug → name. */
export function parseCatalogTitles(html: string, base: string): Map<string, string> {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const titles = new Map<string, string>()
  for (const anchor of doc.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href') ?? ''
    const name = anchor.textContent?.trim()
    if (name && /^(?:classic\/)?[\w-]+\/[^/]+\.md$/.test(href)) titles.set(`${base}/${href}`, name)
  }
  return titles
}

export function normalizeChampions(ids: Readonly<ChampionsResponse>): Champion[] {
  return ids.map((id) => ({
    id,
    name: prettifySlug(id),
    tags: [],
    page: `facts/champions/${id}.md`,
  }))
}

/** Keeps the best-scoring occurrence of each (page, section). */
export function normalizeSearch(hits: readonly SearchHitResponse[]): SearchHit[] {
  const best = new Map<string, SearchHit>()
  for (const hit of hits) {
    const ref = parseWikiPath(hit.path)
    const [title = ref.title, ...rest] = hit.heading.split(' / ')
    const section = rest.join(' / ') || undefined
    const candidate: SearchHit = {
      slug: hit.path,
      title,
      section,
      snippet: hit.text.replace(/\s+/g, ' ').trim().slice(0, 220),
      score: hit.score,
      version: ref.kind === 'fact' ? ref.version : undefined,
    }
    const key = `${canonicalWikiPath(hit.path)}|${hit.heading}`
    const current = best.get(key)
    if (
      !current ||
      candidate.score > current.score ||
      (candidate.score === current.score &&
        compareVersions(candidate.version ?? '0', current.version ?? '0') > 0)
    ) {
      best.set(key, candidate)
    }
  }
  return [...best.values()].sort((a, b) => b.score - a.score)
}
