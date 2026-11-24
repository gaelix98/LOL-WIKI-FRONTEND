<script setup lang="ts">
import { computed } from 'vue'

import HexFrame from '@/components/hextech/HexFrame.vue'
import { CHAMPION_STATS, formatNumber, formatRanks } from '@/utils/facts'

interface Ability {
  Name?: string
  Effect?: string
  Cooldown?: number[]
  Cost?: number[]
}

const props = defineProps<{ facts: Record<string, unknown> }>()

const abilities = computed(() =>
  (['Passive', 'Q', 'W', 'E', 'R'] as const)
    .map((key) => ({ key, ...(props.facts[key] as Ability | undefined) }))
    .filter((ability) => ability.Name),
)

const stats = computed(() => {
  const values = (props.facts.Stats ?? {}) as Record<string, number>
  // Resourceless champions report 0 mana and 0 growth: those rows say nothing.
  const shown = CHAMPION_STATS.filter(
    (stat) => stat.key in values && (values[stat.key] || (stat.perLevel && values[stat.perLevel])),
  )
  return shown.map((stat) => {
    const growth = stat.perLevel ? values[stat.perLevel] : undefined
    return {
      label: stat.label,
      value: formatNumber(values[stat.key]!),
      growth: growth ? `+${formatNumber(growth)}${stat.percentGrowth ? '%' : ''}` : undefined,
    }
  })
})
</script>

<template>
  <div class="champion hx-profile-grid">
    <section class="champion__abilities" aria-labelledby="abilities-title">
      <h2 id="abilities-title" class="hx-section-title">Abilità</h2>
      <ol class="abilities">
        <li v-for="ability in abilities" :key="ability.key" class="ability">
          <span
            class="ability__key"
            :aria-label="ability.key === 'Passive' ? 'Passiva' : `Tasto ${ability.key}`"
          >
            {{ ability.key === 'Passive' ? 'P' : ability.key }}
          </span>
          <div class="ability__body">
            <h3 class="ability__name">{{ ability.Name }}</h3>
            <p class="ability__effect">{{ ability.Effect }}</p>
            <dl v-if="ability.Cooldown || ability.Cost" class="ability__meta">
              <template v-if="ability.Cooldown?.length">
                <dt>Ricarica</dt>
                <dd>{{ formatRanks(ability.Cooldown) }} s</dd>
              </template>
              <template v-if="ability.Cost?.length && ability.Cost.some((c) => c > 0)">
                <dt>Costo</dt>
                <dd>{{ formatRanks(ability.Cost) }}</dd>
              </template>
            </dl>
          </div>
        </li>
      </ol>
    </section>

    <HexFrame as="aside" class="infobox" aria-labelledby="stats-title">
      <h2 id="stats-title" class="hx-section-title">Statistiche base</h2>
      <dl class="hx-facts">
        <div v-for="stat in stats" :key="stat.label" class="hx-facts__row">
          <dt>{{ stat.label }}</dt>
          <dd>
            {{ stat.value }}
            <span v-if="stat.growth" class="infobox__growth" :title="`${stat.growth} per livello`">
              ({{ stat.growth }})
            </span>
          </dd>
        </div>
      </dl>
      <p class="infobox__hint">Tra parentesi: crescita per livello.</p>
    </HexFrame>
  </div>
</template>

<style scoped>
.abilities {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.ability {
  display: flex;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(70, 55, 20, 0.6);
}
.ability__key {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--hx-gold-4);
  background: linear-gradient(180deg, var(--hx-slate), var(--hx-void));
  box-shadow:
    inset 0 0 0 1px var(--hx-void),
    inset 0 0 10px rgba(0, 0, 0, 0.8);
  font-family: var(--hx-font-display);
  font-weight: 700;
  color: var(--hx-gold-1);
}
.ability__body {
  min-width: 0;
}
.ability__name {
  margin: 0 0 4px;
  font-family: var(--hx-font-display);
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--hx-gold-1);
}
.ability__effect {
  margin: 0;
  line-height: 1.6;
  color: var(--hx-text);
}
.ability__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  margin: 8px 0 0;
  font-size: 0.86rem;
}
.ability__meta dt {
  margin-right: -12px;
  font-family: var(--hx-font-label);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 0.72rem;
  line-height: 1.6rem;
  color: var(--hx-text-muted);
}
.ability__meta dd {
  margin: 0;
  color: var(--hx-cyan-1);
  font-variant-numeric: tabular-nums;
  line-height: 1.6rem;
}
@media (min-width: 960px) {
  .infobox {
    position: sticky;
    top: calc(var(--v-layout-top, 0px) + 16px);
  }
}
.infobox__growth {
  color: var(--hx-text-muted);
  font-size: 0.82rem;
}
.infobox__hint {
  margin: 10px 0 0;
  font-size: 0.74rem;
  color: var(--hx-text-dim);
}
</style>
