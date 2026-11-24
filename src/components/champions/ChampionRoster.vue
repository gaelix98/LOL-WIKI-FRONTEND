<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { mdiMagnify } from '@mdi/js'

import HexButton from '@/components/hextech/HexButton.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import HexLoader from '@/components/hextech/HexLoader.vue'
import { useChampionsStore } from '@/stores/champions'
import ChampionTile from './ChampionTile.vue'

const roster = useChampionsStore()

void roster.load()

const query = shallowRef<string | null>('')
const tag = shallowRef<string | null>(null)

const visible = computed(() => {
  const q = (query.value ?? '').trim().toLocaleLowerCase('it')
  return roster.champions.filter(
    (champion) =>
      (!q ||
        champion.name.toLocaleLowerCase('it').includes(q) ||
        champion.title?.toLocaleLowerCase('it').includes(q)) &&
      (!tag.value || champion.tags.includes(tag.value)),
  )
})
</script>

<template>
  <section class="roster" aria-label="Campioni">
    <div class="roster__filters">
      <VTextField
        v-model="query"
        :prepend-inner-icon="mdiMagnify"
        placeholder="Cerca un campione"
        aria-label="Cerca un campione"
        hide-details
        clearable
        density="compact"
        class="roster__search"
      />
      <VChipGroup
        v-if="roster.tags.length"
        v-model="tag"
        selected-class="roster__chip--on"
        class="roster__tags"
        aria-label="Filtra per ruolo"
      >
        <VChip v-for="item in roster.tags" :key="item" :value="item" size="small" filter>
          {{ item }}
        </VChip>
      </VChipGroup>
      <span class="roster__count"> {{ visible.length }} / {{ roster.champions.length }} </span>
    </div>

    <div v-if="roster.status === 'loading' || roster.status === 'idle'" class="roster__state">
      <HexLoader label="Caricamento dei campioni" />
    </div>

    <HexFrame v-else-if="roster.status === 'error'" tone="danger" class="roster__error">
      <p class="roster__error-title">Impossibile caricare i campioni</p>
      <p class="hx-muted">{{ roster.error }}</p>
      <HexButton size="sm" @click="roster.load(true)">Riprova</HexButton>
    </HexFrame>

    <p v-else-if="visible.length === 0" class="roster__empty">
      Nessun campione corrisponde ai filtri. Svuota la ricerca o cambia ruolo.
    </p>

    <div v-else class="roster__scroll" data-scroll-reset>
      <ul class="roster__grid">
        <li v-for="champion in visible" :key="champion.id">
          <ChampionTile :champion="champion" :portrait="roster.portraitFor(champion.id)" />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.roster {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.roster__scroll {
  flex: 1;
  min-height: 0;
  margin: 0 -8px;
  padding: 4px 8px 48px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.roster__filters {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin-bottom: 24px;
}
.roster__search {
  flex: 0 1 300px;
  min-width: 220px;
}
.roster__tags {
  flex: 1 1 auto;
  min-width: 0;
}
.roster__tags :deep(.v-slide-group__container) {
  scrollbar-width: none;
}
.roster__tags :deep(.v-slide-group__container::-webkit-scrollbar) {
  display: none;
}
.roster__tags :deep(.v-chip) {
  font-family: var(--hx-font-label);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
  border-color: var(--hx-gold-5);
}
.roster__tags :deep(.roster__chip--on) {
  color: var(--hx-gold-1);
  border-color: var(--hx-gold-2);
  background: rgba(200, 170, 110, 0.12);
}
.roster__count {
  margin-left: auto;
  font-family: var(--hx-font-label);
  font-weight: 600;
  font-size: 0.8rem;
  letter-spacing: 0.1em;
  color: var(--hx-text-dim);
  font-variant-numeric: tabular-nums;
}
.roster__state {
  display: flex;
  justify-content: center;
  padding: 72px 0;
}
.roster__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  max-width: 520px;
  padding: 20px 22px;
}
.roster__error p {
  margin: 0;
}
.roster__error-title {
  font-family: var(--hx-font-display);
  font-size: 1.1rem;
  color: var(--hx-gold-1);
}
.roster__empty {
  color: var(--hx-text-muted);
}
.roster__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 22px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 599.98px) {
  .roster__search {
    flex-basis: 100%;
  }
  .roster__count {
    display: none;
  }
  .roster__grid {
    grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
    gap: 16px 10px;
  }
}
</style>
