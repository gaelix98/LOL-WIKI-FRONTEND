<script setup lang="ts">
import { computed } from 'vue'

import HexFrame from '@/components/hextech/HexFrame.vue'
import { useWikiStore } from '@/stores/wiki'
import { entityRoute } from '@/utils/entityRoutes'
import { MAP_LABELS, formatItemStat, formatNumber, statLabel } from '@/utils/facts'

const props = defineProps<{ facts: Record<string, unknown>; version: string; locale: string }>()

const wiki = useWikiStore()

const cost = computed(() => (props.facts.Cost ?? {}) as Record<string, number | boolean>)
const stats = computed(() =>
  Object.entries((props.facts.Stats ?? {}) as Record<string, number>).map(([key, value]) => ({
    key,
    label: statLabel(key),
    value: formatItemStat(key, value),
  })),
)
const components = computed(() =>
  ((props.facts.Components ?? []) as string[]).map((id) => ({
    id,
    name:
      wiki.titles.get(`facts/${props.version}/${props.locale}/items/${id}.md`) ?? `Oggetto ${id}`,
  })),
)
const maps = computed(() =>
  Object.entries((props.facts.Maps ?? {}) as Record<string, boolean>)
    .filter(([id, available]) => available && MAP_LABELS[id])
    .map(([id]) => MAP_LABELS[id]!),
)
</script>

<template>
  <div class="item hx-profile-grid">
    <section aria-labelledby="effect-title">
      <h2 id="effect-title" class="hx-section-title">Effetto</h2>
      <p class="item__effect">{{ facts.Effect || 'Nessun effetto descritto.' }}</p>

      <template v-if="components.length">
        <h2 class="hx-section-title">Componenti</h2>
        <ul class="item__components">
          <li v-for="component in components" :key="component.id">
            <RouterLink :to="entityRoute('items', component.id)">{{ component.name }}</RouterLink>
          </li>
        </ul>
      </template>
    </section>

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

      <template v-if="maps.length">
        <h2 class="hx-section-title infobox__section">Disponibile in</h2>
        <p class="infobox__maps">{{ maps.join(' · ') }}</p>
      </template>
    </HexFrame>
  </div>
</template>

<style scoped>
.item__effect {
  margin: 0 0 28px;
  line-height: 1.7;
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
  display: inline-block;
  padding: 4px 12px;
  border: 1px solid var(--hx-gold-5);
  color: var(--hx-gold-2);
  text-decoration: none;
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
