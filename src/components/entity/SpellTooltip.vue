<script setup lang="ts">
import { computed } from 'vue'

import { splitTooltip } from '@/utils/facts'

/** Data Dragon tooltip; values neither Data Dragon nor the game data publish are marked, not guessed. */
const props = defineProps<{ text: string; gamePatch?: string | null }>()

const segments = computed(() => splitTooltip(props.text))
const hasMissing = computed(() => segments.value.some((segment) => segment.missing))
</script>

<template>
  <div class="tooltip">
    <p class="tooltip__text">
      <template v-for="(segment, index) in segments" :key="index">
        <abbr
          v-if="segment.missing"
          class="tooltip__missing"
          :title="`Valore non disponibile (${segment.text})`"
          >?</abbr
        >
        <template v-else>{{ segment.text }}</template>
      </template>
    </p>
    <p v-if="hasMissing" class="tooltip__note">
      <abbr class="tooltip__missing" aria-hidden="true">?</abbr>
      {{
        gamePatch
          ? `valore non disponibile nei dati di gioco (patch ${gamePatch}).`
          : 'valore non pubblicato in Data Dragon.'
      }}
    </p>
  </div>
</template>

<style scoped>
.tooltip__text {
  margin: 0;
  padding: 10px 14px;
  border-left: 2px solid var(--hx-cyan-4);
  background: rgba(10, 50, 60, 0.25);
  line-height: 1.65;
  white-space: pre-line;
  color: var(--hx-text);
}
.tooltip__missing {
  display: inline-grid;
  place-items: center;
  min-width: 1.3em;
  height: 1.3em;
  margin: 0 1px;
  border: 1px solid var(--hx-cyan-4);
  font-size: 0.78em;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  vertical-align: 0.08em;
  color: var(--hx-cyan-2);
  cursor: help;
}
.tooltip__note {
  margin: 6px 0 0;
  font-size: 0.74rem;
  color: var(--hx-text-dim);
}
</style>
