import { defineStore } from 'pinia'
import { computed } from 'vue'

import { normalizeChampions } from '@/api/normalize'
import type { Champion } from '@/api/types'
import { listChampionIds } from '@/api/wiki'
import { useDataDragon } from '@/composables/useDataDragon'
import { useResource } from '@/composables/useResource'
import { useWikiStore } from './wiki'

export const useChampionsStore = defineStore('champions', () => {
  const ids = useResource(listChampionIds)
  const wiki = useWikiStore()
  const dragon = useDataDragon()

  const champions = computed<Champion[]>(() =>
    normalizeChampions(ids.data.value ?? [], wiki.latestVersion, wiki.locale)
      .map((champion) => {
        const info = dragon.infoFor(champion.id)
        return {
          ...champion,
          name: (champion.page && wiki.titles.get(champion.page)) ?? info?.name ?? champion.name,
          title: info?.title,
          tags: info?.tags ?? [],
        }
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'it')),
  )

  const tags = computed(() =>
    [...new Set(champions.value.flatMap((champion) => champion.tags))].sort((a, b) =>
      a.localeCompare(b, 'it'),
    ),
  )

  const status = computed(() => (wiki.status === 'error' ? 'error' : ids.status.value))
  const error = computed(() => ids.error.value ?? wiki.error)

  async function load(force = false) {
    await Promise.all([ids.load(force), wiki.load(force)])
  }

  return { champions, tags, status, error, load, portraitFor: dragon.portraitFor }
})
