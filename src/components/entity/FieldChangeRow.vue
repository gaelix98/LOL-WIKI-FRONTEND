<script setup lang="ts">
import { computed } from 'vue'

import type { FieldChange } from '@/api/types'
import { fieldLabel, formatNumber, formatValue, isProse } from '@/utils/facts'
import { diffWords } from '@/utils/textDiff'

const props = defineProps<{ change: FieldChange }>()

const label = computed(() => fieldLabel(props.change.field))

const prose = computed(() =>
  props.change.change === 'changed' && isProse(props.change.before) && isProse(props.change.after)
    ? diffWords(props.change.before, props.change.after)
    : null,
)

/** Ranked numbers: highlight only the ranks that moved. */
const ranks = computed(() => {
  const { before, after } = props.change
  if (!Array.isArray(before) || !Array.isArray(after) || before.length !== after.length) return null
  if (![...before, ...after].every((value) => typeof value === 'number')) return null
  return (after as number[]).map((value, index) => ({
    text: formatNumber(value),
    moved: value !== before[index],
  }))
})

const direction = computed(() => {
  const { before, after } = props.change
  if (typeof before !== 'number' || typeof after !== 'number') return null
  return after > before ? 'up' : 'down'
})
</script>

<template>
  <li class="change" :class="`change--${change.change}`">
    <span class="change__field">{{ label }}</span>

    <span v-if="prose" class="change__prose">
      <template v-for="(part, index) in prose" :key="index">
        <ins v-if="part.type === 'added'">{{ part.text }}</ins>
        <del v-else-if="part.type === 'removed'">{{ part.text }}</del>
        <span v-else>{{ part.text }}</span>
      </template>
    </span>

    <span v-else-if="change.change === 'added'" class="change__value">
      <span class="change__tag">aggiunto</span> {{ formatValue(change.after) }}
    </span>
    <span v-else-if="change.change === 'removed'" class="change__value">
      <span class="change__tag">rimosso</span> <del>{{ formatValue(change.before) }}</del>
    </span>

    <span v-else class="change__value">
      <span class="change__before">{{ formatValue(change.before) }}</span>
      <span class="change__arrow" aria-label="diventa">→</span>
      <span class="change__after">
        <template v-if="ranks">
          <template v-for="(rank, index) in ranks" :key="index">
            <span v-if="index" class="change__sep"> / </span>
            <mark v-if="rank.moved">{{ rank.text }}</mark>
            <span v-else>{{ rank.text }}</span>
          </template>
        </template>
        <template v-else>{{ formatValue(change.after) }}</template>
        <span
          v-if="direction"
          class="change__dir"
          :aria-label="direction === 'up' ? 'aumentato' : 'diminuito'"
        >
          {{ direction === 'up' ? '▲' : '▼' }}
        </span>
      </span>
    </span>
  </li>
</template>

<style scoped>
.change {
  display: grid;
  grid-template-columns: minmax(140px, 220px) minmax(0, 1fr);
  gap: 4px 16px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(70, 55, 20, 0.4);
  font-size: 0.92rem;
}
.change:last-child {
  border-bottom: 0;
}
.change__field {
  font-family: var(--hx-font-label);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--hx-gold-2);
}
.change__value,
.change__prose {
  min-width: 0;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
.change__prose {
  line-height: 1.6;
}
.change__before {
  color: var(--hx-text-muted);
}
.change__arrow {
  margin: 0 8px;
  color: var(--hx-gold-4);
}
.change__after {
  color: var(--hx-gold-1);
}
.change__sep {
  color: var(--hx-text-dim);
}
mark {
  padding: 0 2px;
  background: rgba(10, 200, 185, 0.16);
  color: var(--hx-cyan-1);
}
ins {
  background: rgba(10, 200, 185, 0.16);
  color: var(--hx-cyan-1);
  text-decoration: none;
}
del {
  color: #f08c9b;
  text-decoration-color: rgba(232, 64, 87, 0.6);
}
.change__dir {
  margin-left: 6px;
  font-size: 0.7rem;
  color: var(--hx-text-muted);
}
.change__tag {
  margin-right: 6px;
  padding: 0 6px;
  border: 1px solid var(--hx-gold-5);
  font-family: var(--hx-font-label);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
}
@media (max-width: 599.98px) {
  .change {
    grid-template-columns: 1fr;
  }
}
</style>
