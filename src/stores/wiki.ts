import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import { parseCatalogTitles, parseWikiPath } from '@/api/normalize'
import type { WikiPageRef } from '@/api/types'
import { listWikiPages, readWikiPage } from '@/api/wiki'
import { useResource } from '@/composables/useResource'
import { routeForPath } from '@/utils/entityRoutes'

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
  /** Display names from the catalog index page ("Belveth" → "Bel'Veth", "1001" → "Boots"). */
  const titles = shallowRef<ReadonlyMap<string, string>>(new Map())

  const latestVersion = computed(() => index.data.value?.latestVersion ?? null)
  const locale = computed(() => index.data.value?.locale ?? null)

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
    const version = latestVersion.value
    if (!version || !locale.value || titles.value.size) return
    const base = `facts/${version}/${locale.value}`
    try {
      titles.value = parseCatalogTitles(await readWikiPage(`${base}/index.md`), base)
    } catch {
      // Titles are cosmetic: pages keep their file-derived names.
    }
  }

  async function load(force = false) {
    await index.load(force)
    await loadTitles()
  }

  /** Same page in the latest catalog, e.g. an older-version source of a chat answer. */
  function latestEquivalent(slug: string): string | undefined {
    const ref = parseWikiPath(slug)
    if (ref.kind !== 'fact' || !latestVersion.value || !locale.value) return undefined
    return `facts/${latestVersion.value}/${locale.value}/${ref.group}/${slug.split('/').pop()}`
  }

  /** Maps a loose link target ("Ahri", "ahri.md") onto a known page; falls back to the target. */
  function resolveSlug(target: string): string {
    if (bySlug.value.has(target) || target.includes('/')) return target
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

  /** Entity profile for current catalog facts, raw reader for everything else. */
  function routeFor(slug: string) {
    return routeForPath(slug, latestVersion.value)
  }

  function describe(slug: string): WikiPageRef {
    const known = bySlug.value.get(slug)
    if (known) return known
    const ref = parseWikiPath(slug)
    const equivalent = latestEquivalent(slug)
    return { ...ref, title: (equivalent && titles.value.get(equivalent)) ?? ref.title }
  }

  return {
    pages,
    groups,
    titles,
    latestVersion,
    locale,
    status: index.status,
    error: index.error,
    load,
    resolveSlug,
    describe,
    routeFor,
  }
})
