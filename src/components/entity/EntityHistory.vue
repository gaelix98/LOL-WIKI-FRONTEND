<script setup lang="ts">
import { computed, shallowRef, useId, watch } from 'vue'

import type { HistoryTrack } from '@/api/types'
import HexDivider from '@/components/hextech/HexDivider.vue'
import HistoryEntryItem from './HistoryEntryItem.vue'
import { sortTracks, trackMeta } from './tracks'

const props = defineProps<{ tracks: readonly HistoryTrack[]; entityName: string }>()

const uid = useId()
const tracks = computed(() => sortTracks(props.tracks))
const selected = shallowRef(0)

// Open the first source that actually has something to show.
watch(
  tracks,
  (value) => {
    const firstWithEntries = value.findIndex((track) => track.entries.length > 0)
    selected.value = Math.max(0, firstWithEntries)
  },
  { immediate: true },
)

const active = computed(() => tracks.value[selected.value])
const meta = computed(() => (active.value ? trackMeta(active.value.source) : null))
const first = computed(() => active.value?.coverage[0])
const last = computed(() => active.value?.coverage[active.value.coverage.length - 1])

function onKeydown(event: KeyboardEvent) {
  const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (!step) return
  event.preventDefault()
  selected.value = (selected.value + step + tracks.value.length) % tracks.value.length
  document.getElementById(`${uid}-tab-${selected.value}`)?.focus()
}
</script>

<template>
  <section class="history" aria-labelledby="history-title">
    <HexDivider label="Storico delle modifiche" class="history__divider" />
    <h2 id="history-title" class="hx-visually-hidden">Storico delle modifiche</h2>

    <div class="tabs" role="tablist" aria-label="Fonti dello storico" @keydown="onKeydown">
      <button
        v-for="(track, index) in tracks"
        :id="`${uid}-tab-${index}`"
        :key="track.source"
        type="button"
        role="tab"
        class="tabs__tab"
        :aria-selected="index === selected"
        :aria-controls="`${uid}-panel`"
        :tabindex="index === selected ? 0 : -1"
        @click="selected = index"
      >
        {{ trackMeta(track.source).label }}
        <span class="tabs__count">{{ track.entries.length }}</span>
      </button>
    </div>

    <div
      v-if="active && meta"
      :id="`${uid}-panel`"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-${selected}`"
      class="panel"
    >
      <p class="panel__about">{{ meta.describe(first, last) }}</p>
      <ol v-if="active.entries.length" class="timeline">
        <HistoryEntryItem
          v-for="entry in active.entries"
          :key="entry.version"
          :entry="entry"
          :source="active.source"
          :entity-name="entityName"
        />
      </ol>
      <p v-else class="panel__empty">{{ meta.empty(first, last) }}</p>
    </div>
  </section>
</template>

<style scoped>
.history__divider {
  margin: 48px 0 20px;
}
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  border-bottom: 1px solid var(--hx-gold-5);
}
.tabs__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 0;
  background: none;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.86rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
  cursor: pointer;
}
.tabs__tab::after {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: -1px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--hx-gold-2), transparent);
  box-shadow: 0 0 10px rgba(200, 170, 110, 0.6);
  transform: scaleX(0);
  transition: transform var(--hx-dur) var(--hx-ease);
}
.tabs__tab:hover,
.tabs__tab[aria-selected='true'] {
  color: var(--hx-gold-1);
}
.tabs__tab[aria-selected='true']::after {
  transform: scaleX(1);
}
.tabs__count {
  min-width: 22px;
  padding: 0 6px;
  border: 1px solid var(--hx-gold-5);
  font-size: 0.72rem;
  letter-spacing: 0;
  color: var(--hx-gold-2);
}
.panel {
  padding-top: 16px;
}
.panel__about {
  max-width: 72ch;
  margin: 0 0 22px;
  font-size: 0.84rem;
  line-height: 1.55;
  color: var(--hx-text-muted);
}
.panel__empty {
  margin: 0;
  color: var(--hx-text);
}
.timeline {
  position: relative;
  margin: 0;
  padding: 0 0 0 6px;
  list-style: none;
}
.timeline::before {
  content: '';
  position: absolute;
  top: 8px;
  bottom: 24px;
  left: 6px;
  width: 1px;
  background: linear-gradient(180deg, var(--hx-gold-3), var(--hx-gold-5) 70%, transparent);
}
</style>
