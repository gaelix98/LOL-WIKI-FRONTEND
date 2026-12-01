<script setup lang="ts">
import { computed, reactive } from 'vue'

import type { DataMode } from '@/api/types'
import HexFrame from '@/components/hextech/HexFrame.vue'
import { itemIcon } from '@/composables/useDataDragon'
import { MODE_LABELS, useModesStore } from '@/stores/modes'
import { useWikiStore } from '@/stores/wiki'
import { entityPagePath, entityRoute } from '@/utils/entityRoutes'
import {
  ITEM_DETAIL_LABELS,
  formatItemStat,
  formatNumber,
  formatValue,
  statLabel,
} from '@/utils/facts'

const props = defineProps<{
  facts: Record<string, unknown>
  version: string
  locale: string
  mode?: DataMode
  gameModes?: readonly string[]
}>()

const wiki = useWikiStore()
const modes = useModesStore()
void modes.load()

const cost = computed(() => (props.facts.Cost ?? {}) as Record<string, number | boolean>)
const stats = computed(() =>
  Object.entries((props.facts.Stats ?? {}) as Record<string, number>).map(([key, value]) => ({
    key,
    label: statLabel(key),
    value: formatItemStat(key, value),
  })),
)

/** Component in the same data mode when it exists there (League Classic), else the base item. */
function target(id: string): { mode: DataMode; path: string } {
  if (props.mode) {
    const own = modes.pathOf('items', id, props.mode)
    if (own) return { mode: props.mode, path: own }
  }
  return { mode: '', path: modes.pathOf('items', id) ?? entityPagePath('items', id) }
}

/** Recipe links with repeated components counted once ("Dagger ×2"). */
function recipe(ids: unknown) {
  const counts = new Map<string, number>()
  for (const id of (ids ?? []) as string[]) counts.set(id, (counts.get(id) ?? 0) + 1)
  return [...counts].map(([id, count]) => {
    const { mode, path } = target(id)
    return {
      id,
      count,
      mode,
      name: modes.titles.get(path) ?? wiki.titles.get(path) ?? `Oggetto ${id}`,
      icon: itemIcon(props.version, id, mode),
    }
  })
}
const components = computed(() => recipe(props.facts.Components))
const buildsInto = computed(() => recipe(props.facts['Builds into']))
const recipeParts = computed(() =>
  [
    { key: 'from', label: 'Si costruisce da', items: components.value },
    { key: 'into', label: 'Si combina in', items: buildsInto.value },
  ].filter((part) => part.items.length),
)
const failedIcons = reactive(new Set<string>())

/** Game modes listing this exact item (mode-specific variants replace the generic one). */
const maps = computed(() => (props.gameModes ?? []).map((id) => MODE_LABELS[id] ?? id))
const details = computed(() =>
  Object.entries(ITEM_DETAIL_LABELS)
    .filter(([key]) => props.facts[key] !== undefined)
    .map(([key, label]) => ({ key, label, value: formatValue(props.facts[key]) })),
)
</script>

<template>
  <div class="item hx-profile-grid">
    <div class="hx-stack">
      <section aria-labelledby="effect-title">
        <p v-if="facts.Plaintext" class="item__plaintext">{{ facts.Plaintext }}</p>
        <h2 id="effect-title" class="hx-section-title">Effetto</h2>
        <p class="item__effect">{{ facts.Effect || 'Nessun effetto descritto.' }}</p>
      </section>

      <section v-if="recipeParts.length" aria-labelledby="recipe-title">
        <h2 id="recipe-title" class="hx-section-title">Ricetta</h2>
        <div class="recipe">
          <div v-for="part in recipeParts" :key="part.key">
            <h3 class="recipe__title">{{ part.label }}</h3>
            <ul class="item__components">
              <li v-for="component in part.items" :key="component.id">
                <RouterLink :to="entityRoute('items', component.id, component.mode)">
                  <img
                    v-if="component.icon && !failedIcons.has(component.id)"
                    :src="component.icon"
                    alt=""
                    width="24"
                    height="24"
                    loading="lazy"
                    @error="failedIcons.add(component.id)"
                  />
                  {{ component.name }}
                  <span v-if="component.count > 1" class="recipe__count"
                    >×{{ component.count }}</span
                  >
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>

    <HexFrame as="aside" class="infobox" aria-label="Dati dell'oggetto">
      <h2 class="hx-section-title">Costo</h2>
      <dl class="hx-facts">
        <div v-if="typeof cost.total === 'number'" class="hx-facts__row">
          <dt>Totale</dt>
          <dd class="infobox__gold">{{ formatNumber(cost.total) }}</dd>
        </div>
        <div v-if="typeof cost.base === 'number' && cost.base !== cost.total" class="hx-facts__row">
          <dt>Combinazione</dt>
          <dd>{{ formatNumber(cost.base) }}</dd>
        </div>
        <div v-if="typeof cost.sell === 'number'" class="hx-facts__row">
          <dt>Vendita</dt>
          <dd>{{ formatNumber(cost.sell) }}</dd>
        </div>
        <div v-if="cost.purchasable === false" class="hx-facts__row">
          <dt>Acquistabile</dt>
          <dd>no</dd>
        </div>
      </dl>

      <template v-if="stats.length">
        <h2 class="hx-section-title infobox__section">Statistiche</h2>
        <dl class="hx-facts">
          <div v-for="stat in stats" :key="stat.key" class="hx-facts__row">
            <dt>{{ stat.label }}</dt>
            <dd>+{{ stat.value }}</dd>
          </div>
        </dl>
      </template>

      <h2 class="hx-section-title infobox__section">Disponibile in</h2>
      <p class="infobox__maps">
        {{
          maps.length ? maps.join(' · ') : 'Nessuna modalità: sostituito da una variante specifica'
        }}
      </p>

      <template v-if="details.length">
        <h2 class="hx-section-title infobox__section">Dettagli</h2>
        <dl class="hx-facts">
          <div v-for="detail in details" :key="detail.key" class="hx-facts__row">
            <dt>{{ detail.label }}</dt>
            <dd>{{ detail.value }}</dd>
          </div>
        </dl>
      </template>
    </HexFrame>
  </div>
</template>

<style scoped>
.item__plaintext {
  margin: 0 0 20px;
  font-size: 1.02rem;
  font-style: italic;
  color: var(--hx-gold-2);
}
.item__effect {
  margin: 0;
  line-height: 1.7;
  white-space: pre-line;
}
.recipe {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.recipe__title {
  margin: 0 0 8px;
  font-family: var(--hx-font-label);
  font-weight: 600;
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
}
.recipe__count {
  color: var(--hx-cyan-2);
  font-variant-numeric: tabular-nums;
}
.item__components {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.item__components a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px 4px 4px;
  border: 1px solid var(--hx-gold-5);
  color: var(--hx-gold-2);
  text-decoration: none;
}
.item__components img {
  border: 1px solid var(--hx-gold-4);
}
.item__components a:hover {
  border-color: var(--hx-gold-3);
  color: var(--hx-gold-1);
}
.infobox__section {
  margin-top: 18px;
}
.infobox__gold {
  color: var(--hx-gold-3);
  font-weight: 600;
}
.infobox__maps {
  margin: 0;
  font-size: 0.88rem;
  color: var(--hx-text);
}
</style>
