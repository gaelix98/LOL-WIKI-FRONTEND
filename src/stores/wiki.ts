import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import {
  CATALOG_INDEX,
  canonicalWikiPath,
  parseCatalogTitles,
  parseWikiPath,
} from '@/api/normalize'
import type { WikiPageRef } from '@/api/types'
import { listWikiPages, readWikiPage } from '@/api/wiki'
import { useResource } from '@/composables/useResource'
import { routeForPath } from '@/utils/entityRoutes'
import { useModesStore } from './modes'

/** Codex sections, in display order. */
const GROUPS: Array<{ key: string; label: string }> = [
  { key: 'patches', label: 'Note delle patch' },
  { key: 'champions', label: 'Campioni' },
  { key: 'items', label: 'Oggetti' },
  { key: 'runes', label: 'Rune' },
  { key: 'summoner-spells', label: "Incantesimi dell'evocatore" },
]

const basename = (value: string) =>
  (value.split('/').pop() ?? value).replace(/\.md$/i, '').toLowerCase()
const loose = (value: string) => basename(value).replace(/[^\p{L}\p{N}]+/gu, '')

export const useWikiStore = defineStore('wiki', () => {
  const index = useResource(listWikiPages)
  const modes = useModesStore()
  /** Display names from the catalog index page ("Belveth" → "Bel'Veth", "1001" → "Boots"). */
  const titles = shallowRef<ReadonlyMap<string, string>>(new Map())

  const pages = computed<WikiPageRef[]>(() =>
    (index.data.value?.pages ?? []).map((page) => ({
      ...page,
      title: titles.value.get(page.slug) ?? page.title,
    })),
  )

  const bySlug = computed(() => new Map(pages.value.map((page) => [page.slug, page])))

  const groups = computed(() => {
    const buckets = new Map<string, WikiPageRef[]>()
    for (const page of pages.value) {
      if (page.kind === 'index') continue
      const key = page.group ?? 'other'
      const bucket = buckets.get(key)
      if (bucket) bucket.push(page)
      else buckets.set(key, [page])
    }
    const known = GROUPS.filter((group) => buckets.has(group.key))
    const extra = [...buckets.keys()].filter((key) => !GROUPS.some((group) => group.key === key))
    return [
      ...known,
      ...extra.map((key) => ({ key, label: key === 'other' ? 'Altre pagine' : key })),
    ].map(({ key, label }) => ({
      key,
      label,
      items: [...buckets.get(key)!].sort((a, b) =>
        key === 'patches'
          ? b.title.localeCompare(a.title, 'it', { numeric: true })
          : a.title.localeCompare(b.title, 'it'),
      ),
    }))
  })

  async function loadTitles() {
    if (titles.value.size || !index.data.value?.pages.some((page) => page.kind === 'fact')) return
    try {
      titles.value = parseCatalogTitles(await readWikiPage(CATALOG_INDEX), 'facts')
    } catch {
      // Titles are cosmetic: pages keep their file-derived names.
    }
  }

  async function load(force = false) {
    await Promise.all([index.load(force), modes.load(force)])
    await loadTitles()
  }

  /** Maps a loose link target ("Ahri", "ahri.md") onto a known page; falls back to the target. */
  function resolveSlug(target: string): string {
    if (bySlug.value.has(target) || target.includes('/')) return canonicalWikiPath(target)
    for (const normalize of [basename, loose]) {
      const wanted = normalize(target)
      const match = pages.value.find(
        (page) =>
          page.kind !== 'index' &&
          (normalize(page.slug) === wanted || normalize(page.title) === wanted),
      )
      if (match) return match.slug
    }
    return target
  }

  /** Entity profile for catalog pages (readable or legacy paths), raw reader otherwise. */
  function routeFor(slug: string) {
    return routeForPath(slug, (path) => modes.entityAt(path))
  }

  function describe(slug: string): WikiPageRef {
    const canonical = canonicalWikiPath(slug)
    const known = bySlug.value.get(canonical)
    const ref = parseWikiPath(slug)
    const entity = modes.entityAt(canonical) ?? modes.entityOfHistory(canonical)
    const name = (path: string) => modes.titles.get(path) ?? titles.value.get(path)
    if (entity) {
      const page = modes.pathOf(entity.kind, entity.id, entity.mode) ?? canonical
      const title = name(page) ?? ref.title
      return {
        ...ref,
        id: entity.id,
        mode: entity.mode,
        group: entity.kind,
        slug,
        title: ref.kind === 'history' ? `${title} · Cronologia` : title,
      }
    }
    if (known) return { ...known, slug, version: ref.version, locale: ref.locale }
    const history = ref.kind === 'history' && name(`facts/${ref.group}/${ref.id}.md`)
    return {
      ...ref,
      title: history ? `${history} · Cronologia` : (name(canonical) ?? ref.title),
    }
  }

  return {
    pages,
    groups,
    titles,
    status: index.status,
    error: index.error,
    load,
    resolveSlug,
    describe,
    routeFor,
  }
})
