<script setup lang="ts">
import { computed } from 'vue'

import SpellTooltip from '@/components/entity/SpellTooltip.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import { MODE_LABELS, fieldLabel, formatRanks, formatValue } from '@/utils/facts'

/** Runes, summoner spells and any future kind: effect text plus a details box. */
const props = defineProps<{ facts: Record<string, unknown> }>()

/** Shown in their own sections, or raw asset paths. */
const HIDDEN = new Set(['Effect', 'Summary', 'Tooltip', 'Image', 'Icon'])

function detailValue(key: string, value: unknown): string {
  if (key === 'Cooldown' && Array.isArray(value)) return `${formatRanks(value as number[])} s`
  if (key === 'Range' && Array.isArray(value)) return formatRanks(value as number[])
  if (key === 'Modes' && Array.isArray(value))
    return (value as string[]).map((mode) => MODE_LABELS[mode] ?? mode).join(', ')
  if (key === 'Slot' && typeof value === 'number')
    return value === 0 ? 'Chiave di volta' : `Riga ${value}`
  return formatValue(value)
}

const details = computed(() =>
  Object.entries(props.facts)
    .filter(([key]) => !HIDDEN.has(key))
    .map(([key, value]) => ({
      key,
      label: fieldLabel(key),
      value: detailValue(key, value),
      chips:
        key === 'Modes' && Array.isArray(value)
          ? (value as string[]).map((mode) => MODE_LABELS[mode] ?? mode)
          : undefined,
    })),
)

const summary = computed(() => props.facts.Summary as string | undefined)
/** Tooltips that only repeat the effect text add nothing. */
const tooltip = computed(() => {
  const text = props.facts.Tooltip
  return typeof text === 'string' && text.trim() !== String(props.facts.Effect ?? '').trim()
    ? text
    : undefined
})
</script>

<template>
  <div class="generic hx-profile-grid">
    <div class="hx-stack">
      <section v-if="summary" aria-labelledby="generic-summary">
        <h2 id="generic-summary" class="hx-section-title">Sintesi</h2>
        <p class="generic__summary">{{ summary }}</p>
      </section>
      <section aria-labelledby="generic-effect">
        <h2 id="generic-effect" class="hx-section-title">Effetto</h2>
        <p class="generic__effect">{{ facts.Effect || 'Nessun effetto descritto.' }}</p>
      </section>
      <section v-if="tooltip" aria-labelledby="generic-tooltip">
        <h2 id="generic-tooltip" class="hx-section-title">Descrizione dettagliata</h2>
        <SpellTooltip :text="tooltip" />
      </section>
    </div>
    <HexFrame v-if="details.length" as="aside" class="infobox" aria-label="Dettagli">
      <h2 class="hx-section-title">Dettagli</h2>
      <dl class="hx-facts">
        <div
          v-for="detail in details"
          :key="detail.key"
          class="hx-facts__row"
          :class="{ 'generic__row--block': detail.chips }"
        >
          <dt>{{ detail.label }}</dt>
          <dd v-if="detail.chips">
            <ul class="hx-chips">
              <li v-for="chip in detail.chips" :key="chip">{{ chip }}</li>
            </ul>
          </dd>
          <dd v-else>{{ detail.value }}</dd>
        </div>
      </dl>
    </HexFrame>
  </div>
</template>

<style scoped>
.generic__summary {
  margin: 0;
  font-size: 1.02rem;
  font-style: italic;
  line-height: 1.6;
  color: var(--hx-gold-2);
}
.generic__effect {
  margin: 0;
  line-height: 1.7;
  white-space: pre-line;
}
.generic__row--block {
  flex-direction: column;
  gap: 8px;
}
.generic__row--block dd {
  text-align: left;
}
</style>
