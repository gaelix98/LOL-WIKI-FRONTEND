<script setup lang="ts">
import { computed } from 'vue'

import HexFrame from '@/components/hextech/HexFrame.vue'
import { MODE_LABELS, fieldLabel, formatRanks, formatValue } from '@/utils/facts'

/** Runes, summoner spells and any future kind: effect text plus a details box. */
const props = defineProps<{ facts: Record<string, unknown> }>()

const details = computed(() =>
  Object.entries(props.facts)
    .filter(([key]) => key !== 'Effect')
    .map(([key, value]) => ({
      label: fieldLabel(key),
      value:
        key === 'Cooldown' && Array.isArray(value)
          ? `${formatRanks(value as number[])} s`
          : key === 'Modes' && Array.isArray(value)
            ? (value as string[]).map((mode) => MODE_LABELS[mode] ?? mode).join(', ')
            : formatValue(value),
    })),
)
</script>

<template>
  <div class="generic hx-profile-grid">
    <section aria-labelledby="generic-effect">
      <h2 id="generic-effect" class="hx-section-title">Effetto</h2>
      <p class="generic__effect">{{ facts.Effect || 'Nessun effetto descritto.' }}</p>
    </section>
    <HexFrame v-if="details.length" as="aside" class="infobox" aria-label="Dettagli">
      <h2 class="hx-section-title">Dettagli</h2>
      <dl class="hx-facts">
        <div v-for="detail in details" :key="detail.label" class="hx-facts__row">
          <dt>{{ detail.label }}</dt>
          <dd>{{ detail.value }}</dd>
        </div>
      </dl>
    </HexFrame>
  </div>
</template>

<style scoped>
.generic__effect {
  margin: 0;
  line-height: 1.7;
}
</style>
