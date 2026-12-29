<script setup lang="ts">
import { computed, reactive } from 'vue'

import type { HistoryEntry } from '@/api/types'
import { renderInline } from '@/utils/markdown'
import FieldChangeRow from './FieldChangeRow.vue'
import { entryHeading } from './tracks'

const props = defineProps<{ entry: HistoryEntry; source: string; entityName: string }>()

const COLLAPSED_ITEMS = 6
const expanded = reactive(new Set<number>())

const EVENTS: Partial<Record<HistoryEntry['event'], string>> = {
  introduced: 'Nuovo nel catalogo',
  removed: 'Rimosso dal catalogo',
  current: 'Versione attuale',
  superseded: 'Versione sostituita da una più recente',
}

const published = computed(() =>
  props.entry.published_at
    ? new Date(props.entry.published_at).toLocaleDateString('it-IT', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null,
)

const nameKey = computed(() => props.entityName.toLocaleLowerCase())

/** "Champions / Ahri" → "Champions": the entity's own name adds nothing on its page. */
function context(value: string | null) {
  if (!value) return null
  const segments = value
    .split(' / ')
    .filter((segment) => segment.toLocaleLowerCase() !== nameKey.value)
  return segments.length ? segments.join(' / ') : null
}

const groups = computed(() =>
  props.entry.notes.map((group, index) => {
    const open = expanded.has(index)
    return {
      index,
      label: group.group,
      items: (open ? group.items : group.items.slice(0, COLLAPSED_ITEMS)).map((item) => ({
        context: context(item.context),
        html: renderInline(item.text),
      })),
      hidden: open ? 0 : Math.max(0, group.items.length - COLLAPSED_ITEMS),
    }
  }),
)
</script>

<template>
  <li class="entry">
    <span class="entry__gem" aria-hidden="true" />
    <header class="entry__head">
      <h3 class="entry__title">{{ entryHeading(source, entry.version) }}</h3>
      <span v-if="published" class="entry__date">{{ published }}</span>
      <span v-if="EVENTS[entry.event]" class="entry__event" :class="`entry__event--${entry.event}`">
        {{ EVENTS[entry.event] }}
      </span>
      <RouterLink
        v-if="entry.path"
        :to="{ name: 'wiki', params: { page: entry.path } }"
        class="entry__source"
      >
        Fonte
      </RouterLink>
    </header>

    <ul v-if="entry.changes.length" class="entry__changes">
      <FieldChangeRow v-for="change in entry.changes" :key="change.field" :change="change" />
    </ul>

    <section v-for="group in groups" :key="group.index" class="notes">
      <h4 class="notes__group">{{ group.label }}</h4>
      <ul class="notes__list">
        <li v-for="(item, index) in group.items" :key="index" class="notes__item">
          <span v-if="item.context" class="notes__context">{{ item.context }}</span>
          <!-- Sanitized by renderInline() -->
          <!-- eslint-disable-next-line vue/no-v-html -->
          <span v-html="item.html" />
        </li>
      </ul>
      <button
        v-if="group.hidden"
        type="button"
        class="notes__more"
        @click="expanded.add(group.index)"
      >
        Mostra altre {{ group.hidden }} note
      </button>
    </section>
  </li>
</template>

<style scoped>
.entry {
  position: relative;
  padding: 0 0 28px 30px;
}
.entry__gem {
  position: absolute;
  top: 6px;
  left: -5px;
  width: 11px;
  height: 11px;
  transform: rotate(45deg);
  border: 1px solid var(--hx-gold-2);
  background: var(--hx-void);
  box-shadow: 0 0 0 3px var(--hx-void);
}
.entry:first-child .entry__gem {
  background: var(--hx-gold-2);
  box-shadow:
    0 0 0 3px var(--hx-void),
    0 0 10px rgba(200, 170, 110, 0.6);
}
.entry__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  margin-bottom: 8px;
}
.entry__title {
  margin: 0;
  font-family: var(--hx-font-display);
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--hx-gold-1);
}
.entry__date {
  font-size: 0.8rem;
  color: var(--hx-text-muted);
}
.entry__event {
  padding: 0 8px;
  border: 1px solid var(--hx-cyan-3);
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hx-cyan-1);
}
.entry__event--removed {
  border-color: var(--hx-crimson);
  color: #f08c9b;
}
.entry__source {
  margin-left: auto;
  font-family: var(--hx-font-label);
  font-weight: 600;
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
  text-decoration: none;
}
.entry__source:hover {
  color: var(--hx-gold-1);
}
.entry__changes {
  margin: 0;
  padding: 2px 14px;
  list-style: none;
  border: 1px solid var(--hx-gold-5);
  background: rgba(1, 10, 19, 0.55);
}
.notes + .notes,
.entry__changes + .notes {
  margin-top: 14px;
}
.notes__group {
  display: inline-block;
  margin: 0 0 6px;
  padding: 1px 8px;
  border-left: 2px solid var(--hx-gold-3);
  background: rgba(200, 155, 60, 0.08);
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hx-gold-2);
}
.notes__list {
  margin: 0;
  padding-left: 1.2em;
}
.notes__item {
  margin: 4px 0;
  line-height: 1.55;
}
.notes__item::marker {
  color: var(--hx-gold-4);
}
.notes__item :deep(strong) {
  color: var(--hx-gold-1);
  font-weight: 600;
}
.notes__context {
  margin-right: 6px;
  font-size: 0.78rem;
  color: var(--hx-text-dim);
}
.notes__context::after {
  content: ' ·';
}
.notes__more {
  margin-top: 4px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 0.84rem;
  color: var(--hx-cyan-2);
  cursor: pointer;
}
.notes__more:hover {
  color: var(--hx-cyan-1);
}
</style>
