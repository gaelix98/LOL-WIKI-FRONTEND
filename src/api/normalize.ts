/** Parsers that turn raw backend payloads into UI models. */
import type {
  ChampionsResponse,
  Champion,
  SearchHit,
  SearchHitResponse,
  WikiIndex,
  WikiIndexResponse,
  WikiPageRef,
} from './types'

const FACT_PATH = /^facts\/(\d+(?:\.\d+)+)\/([a-z]{2}_[A-Z]{2})\/([\w-]+)\/([^/]+)\.md$/
const PATCH_PATH = /^knowledge\/patches\/(\d+\.\d+)\.md$/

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

export function parseWikiPath(path: string): WikiPageRef {
  const fact = FACT_PATH.exec(path)
  if (fact) {
    const [, version, locale, group, id] = fact as unknown as [
      string,
      string,
      string,
      string,
      string,
    ]
    return id === 'index'
      ? { slug: path, title: `Data Dragon ${version}`, kind: 'index', version, locale }
      : { slug: path, title: prettifySlug(id), kind: 'fact', group, version, locale }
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
 * The backend lists every page of every imported Data Dragon version (10 × ~1100).
 * The index keeps catalog facts of the latest version plus patch notes and other pages;
 * older versions stay reachable through links and search.
 */
export function normalizeWikiIndex(paths: Readonly<WikiIndexResponse>): WikiIndex {
  const refs = paths.map(parseWikiPath)
  const versions = refs.filter((ref) => ref.kind === 'fact').map((ref) => ref.version!)
  const latestVersion = versions.sort(compareVersions)[versions.length - 1] ?? null
  const locale = refs.find((ref) => ref.version === latestVersion && ref.locale)?.locale ?? null
  const pages = refs.filter(
    (ref) =>
      ref.kind === 'patch' ||
      ref.kind === 'other' ||
      (ref.kind === 'fact' && ref.version === latestVersion),
  )
  return { pages, latestVersion, locale }
}

/** Parses the catalog index page ("- [Bel'Veth](champions/Belveth.md)") into slug → name. */
export function parseCatalogTitles(html: string, base: string): Map<string, string> {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const titles = new Map<string, string>()
  for (const anchor of doc.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href') ?? ''
    const name = anchor.textContent?.trim()
    if (name && /^[\w-]+\/[^/]+\.md$/.test(href)) titles.set(`${base}/${href}`, name)
  }
  return titles
}

export function normalizeChampions(
  ids: Readonly<ChampionsResponse>,
  version: string | null,
  locale: string | null,
): Champion[] {
  return ids.map((id) => ({
    id,
    name: prettifySlug(id),
    tags: [],
    page: version && locale ? `facts/${version}/${locale}/champions/${id}.md` : undefined,
  }))
}

/**
 * Search returns the same section once per Data Dragon version; keep the best-scoring,
 * newest occurrence of each (page, section) so results are not ten copies of Ahri.
 */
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
    const key = `${ref.group ?? ref.kind}|${hit.path.split('/').pop()}|${hit.heading}`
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
