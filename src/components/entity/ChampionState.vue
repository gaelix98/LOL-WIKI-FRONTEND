<script setup lang="ts">
import { computed, reactive } from 'vue'

import SpellTooltip from '@/components/entity/SpellTooltip.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import type { EntityMedia } from '@/api/types'
import { abilityIcon, skinArt } from '@/composables/useDataDragon'
import {
  CHAMPION_STATS,
  RATING_LABELS,
  type SkinFacts,
  formatNumber,
  formatRanks,
  formatValue,
  groupSkins,
} from '@/utils/facts'

interface Ability {
  Name?: string
  Effect?: string
  Cooldown?: number[]
  Cost?: number[]
  'Spell ID'?: string
  Range?: number[]
  'Max rank'?: number
  Resource?: string
  Tooltip?: string
  'Level up'?: string[]
  'Effect values'?: Record<string, string>
  Ratios?: Record<string, { Link?: string | null; Coeff?: unknown }>
  Image?: string
  /** Placeholders filled from game data: name → rendered value. */
  Values?: Record<string, string>
}

const props = defineProps<{
  facts: Record<string, unknown>
  id: string
  version: string
  name: string
  media?: EntityMedia
  gamePatch?: string | null
}>()

/** "None" / "" mean a resourceless champion in Data Dragon. */
const resource = computed(() => {
  const value = props.facts.Resource
  return typeof value === 'string' && value && value !== 'None' ? value : undefined
})

const abilities = computed(() =>
  (['Passive', 'Q', 'W', 'E', 'R'] as const)
    .map((key) => {
      const ability = (props.facts[key] ?? {}) as Ability
      // Resolved cost text ("20 Mana", "50/60 Energia"), else the raw per-rank cost.
      const costText =
        ability.Resource && !ability.Resource.includes('{{') && /\d/.test(ability.Resource)
          ? ability.Resource
          : ability.Cost?.some((c) => c > 0)
            ? formatRanks(ability.Cost)
            : undefined
      return {
        key,
        ...ability,
        icon:
          props.media?.abilities?.[key === 'Passive' ? 'P' : key] ??
          abilityIcon(props.version, ability.Image, key === 'Passive'),
        costText,
        range: ability.Range?.some((r) => r > 0) ? formatRanks(ability.Range) : undefined,
        hasDetails: !!(
          ability.Tooltip ||
          ability['Level up']?.length ||
          Object.keys(ability['Effect values'] ?? {}).length ||
          Object.keys(ability.Ratios ?? {}).length
        ),
      }
    })
    .filter((ability) => ability.Name),
)

/** Abilities whose detail panel is open (kept across re-renders of the facts). */
const open = reactive(new Set<string>())
function toggle(key: string, event: Event) {
  if ((event.target as HTMLDetailsElement).open) open.add(key)
  else open.delete(key)
}

const ratings = computed(() =>
  Object.entries((props.facts.Ratings ?? {}) as Record<string, number>).map(([key, value]) => ({
    key,
    label: RATING_LABELS[key] ?? key,
    value,
  })),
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
      label: resource.value
        ? stat.label.replace('risorsa', resource.value).replace('Risorsa', resource.value)
        : stat.label,
      value: formatNumber(values[stat.key]!),
      growth: growth ? `+${formatNumber(growth)}${stat.percentGrowth ? '%' : ''}` : undefined,
    }
  })
})

/** Data Dragon skins plus client-only skins (e.g. "Classic Alistar"), with game-client art. */
const skins = computed(() => {
  const art = props.media?.skins ?? {}
  const grouped = groupSkins((props.facts.Skins ?? {}) as Record<string, SkinFacts>)
  const known = new Set(grouped.flatMap((skin) => [skin.num]))
  const extra = Object.entries(art)
    .filter(([num]) => !known.has(num) && !(props.facts.Skins as Record<string, unknown>)?.[num])
    .map(([num, skin]) => ({ num, name: skin.name ?? `Skin ${num}`, chromas: [] as string[] }))
  return [...grouped, ...extra]
    .sort((a, b) => Number(a.num) - Number(b.num))
    .map((skin) => ({
      ...skin,
      name: skin.name === 'default' ? props.name : skin.name,
      art: art[skin.num]?.loading ?? skinArt(props.id, skin.num),
      featured: props.media?.splash_skin === skin.num && skin.num !== '0',
    }))
})
const failedArt = reactive(new Set<string>())

const allyTips = computed(() => (props.facts['Ally tips'] ?? []) as string[])
const enemyTips = computed(() => (props.facts['Enemy tips'] ?? []) as string[])
const lore = computed(() => props.facts.Lore as string | undefined)
</script>

<template>
  <div class="champion hx-profile-grid">
    <div class="champion__main hx-stack">
      <section aria-labelledby="abilities-title">
        <h2 id="abilities-title" class="hx-section-title">Abilità</h2>
        <p v-if="gamePatch" class="champion__source">
          Valori delle abilità dai dati di gioco (CommunityDragon, patch {{ gamePatch }}): per
          livello separati da “/”, scalature tra parentesi.
        </p>
        <ol class="abilities">
          <li v-for="ability in abilities" :key="ability.key" class="ability">
            <span
              class="ability__key"
              :class="{ 'ability__key--icon': ability.icon }"
              :aria-label="ability.key === 'Passive' ? 'Passiva' : `Tasto ${ability.key}`"
            >
              <img
                v-if="ability.icon && !failedArt.has(ability.key)"
                :src="ability.icon"
                alt=""
                width="48"
                height="48"
                loading="lazy"
                @error="failedArt.add(ability.key)"
              />
              <span class="ability__slot">{{ ability.key === 'Passive' ? 'P' : ability.key }}</span>
            </span>
            <div class="ability__body">
              <h3 class="ability__name">
                {{ ability.Name }}
                <code v-if="ability['Spell ID']" class="ability__id">{{
                  ability['Spell ID']
                }}</code>
              </h3>
              <p class="ability__effect">{{ ability.Effect }}</p>
              <dl
                v-if="ability.Cooldown?.length || ability.costText || ability.range"
                class="ability__meta"
              >
                <template v-if="ability.Cooldown?.length">
                  <dt>Ricarica</dt>
                  <dd>{{ formatRanks(ability.Cooldown) }} s</dd>
                </template>
                <template v-if="ability.costText">
                  <dt>Costo</dt>
                  <dd>{{ ability.costText }}</dd>
                </template>
                <template v-if="ability.range">
                  <dt>Gittata</dt>
                  <dd>{{ ability.range }}</dd>
                </template>
                <template v-if="ability['Max rank']">
                  <dt>Livelli</dt>
                  <dd>{{ ability['Max rank'] }}</dd>
                </template>
              </dl>

              <details
                v-if="ability.hasDetails"
                class="ability__details"
                :open="open.has(ability.key)"
                @toggle="toggle(ability.key, $event)"
              >
                <summary>
                  {{
                    Object.keys(ability.Values ?? {}).length
                      ? 'Valori e descrizione dettagliata'
                      : 'Descrizione dettagliata'
                  }}
                </summary>
                <SpellTooltip
                  v-if="ability.Tooltip"
                  :text="ability.Tooltip"
                  :game-patch="Object.keys(ability.Values ?? {}).length ? gamePatch : null"
                />
                <dl class="ability__extra">
                  <template v-if="ability['Level up']?.length">
                    <dt>Aumenta con il livello</dt>
                    <dd>
                      <ul class="hx-chips">
                        <li v-for="label in ability['Level up']" :key="label">{{ label }}</li>
                      </ul>
                    </dd>
                  </template>
                  <template v-if="Object.keys(ability['Effect values'] ?? {}).length">
                    <dt>Valori effetto <code>effectBurn</code></dt>
                    <dd>
                      <span
                        v-for="(value, key) in ability['Effect values']"
                        :key="key"
                        class="ability__value"
                        ><code>{{ key }}</code> {{ value }}</span
                      >
                    </dd>
                  </template>
                  <template v-if="Object.keys(ability.Ratios ?? {}).length">
                    <dt>Rapporti <code>vars</code></dt>
                    <dd>
                      <span v-for="(ratio, key) in ability.Ratios" :key="key" class="ability__value"
                        ><code>{{ key }}</code> {{ formatValue(ratio.Coeff) }}
                        {{ ratio.Link ?? '' }}</span
                      >
                    </dd>
                  </template>
                </dl>
              </details>
            </div>
          </li>
        </ol>
      </section>

      <section v-if="skins.length" aria-labelledby="skins-title">
        <h2 id="skins-title" class="hx-section-title">Skin ({{ skins.length }})</h2>
        <ul class="skins">
          <li v-for="skin in skins" :key="skin.num" class="skin">
            <span class="skin__art">
              <img
                v-if="skin.art && !failedArt.has(`skin-${skin.num}`)"
                :src="skin.art"
                alt=""
                loading="lazy"
                decoding="async"
                @error="failedArt.add(`skin-${skin.num}`)"
              />
            </span>
            <span class="skin__name">{{ skin.name }}</span>
            <span v-if="skin.featured" class="skin__featured">Aspetto della modalità</span>
            <span v-if="skin.chromas.length" class="skin__chromas" :title="skin.chromas.join(', ')">
              {{ skin.chromas.length }} chroma
            </span>
          </li>
        </ul>
      </section>

      <section v-if="allyTips.length || enemyTips.length" aria-labelledby="tips-title">
        <h2 id="tips-title" class="hx-section-title">Consigli</h2>
        <div class="tips">
          <div v-if="allyTips.length">
            <h3 class="tips__title">Giocando con {{ name }}</h3>
            <ul class="tips__list">
              <li v-for="tip in allyTips" :key="tip">{{ tip }}</li>
            </ul>
          </div>
          <div v-if="enemyTips.length">
            <h3 class="tips__title tips__title--enemy">Giocando contro {{ name }}</h3>
            <ul class="tips__list">
              <li v-for="tip in enemyTips" :key="tip">{{ tip }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section v-if="lore" aria-labelledby="lore-title">
        <h2 id="lore-title" class="hx-section-title">Storia</h2>
        <p class="lore">{{ lore }}</p>
      </section>
    </div>

    <HexFrame as="aside" class="infobox" aria-labelledby="profile-title">
      <h2 id="profile-title" class="hx-section-title">Profilo</h2>
      <dl class="hx-facts">
        <div class="hx-facts__row">
          <dt>Risorsa</dt>
          <dd>{{ resource ?? 'Nessuna' }}</dd>
        </div>
        <div class="hx-facts__row">
          <dt>ID</dt>
          <dd>{{ id }}</dd>
        </div>
        <div v-if="facts.Key" class="hx-facts__row">
          <dt>Chiave</dt>
          <dd>{{ facts.Key }}</dd>
        </div>
      </dl>

      <template v-if="ratings.length">
        <h2 class="hx-section-title infobox__section">Valutazioni</h2>
        <dl class="ratings">
          <div v-for="rating in ratings" :key="rating.key" class="rating">
            <dt>{{ rating.label }}</dt>
            <dd>
              <span
                class="rating__bar"
                role="meter"
                aria-valuemin="0"
                aria-valuemax="10"
                :aria-valuenow="rating.value"
                :aria-label="`${rating.label}: ${rating.value} su 10`"
              >
                <span
                  v-for="n in 10"
                  :key="n"
                  class="rating__pip"
                  :class="{ 'rating__pip--on': n <= rating.value }"
                />
              </span>
              <span class="rating__value">{{ rating.value }}</span>
            </dd>
          </div>
        </dl>
      </template>

      <h2 id="stats-title" class="hx-section-title infobox__section">Statistiche base</h2>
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
.infobox__section {
  margin-top: 18px;
}

/* Ability icon with the slot letter as a badge. */
.ability__key {
  position: relative;
}
.ability__key--icon {
  width: 48px;
  height: 48px;
  padding: 0;
  overflow: visible;
}
.ability__key--icon img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ability__key--icon .ability__slot {
  position: absolute;
  right: -6px;
  bottom: -6px;
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 4px;
  border: 1px solid var(--hx-gold-4);
  background: var(--hx-void);
  font-size: 0.72rem;
}
.ability__id {
  margin-left: 6px;
  font-family: var(--hx-font-label);
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--hx-text-dim);
}
.ability__details {
  margin-top: 10px;
}
.ability__details > summary {
  width: fit-content;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hx-cyan-2);
  cursor: pointer;
}
.ability__details > summary:hover {
  color: var(--hx-cyan-1);
}
.ability__details[open] > summary {
  margin-bottom: 10px;
}
.ability__extra {
  margin: 10px 0 0;
  font-size: 0.86rem;
}
.ability__extra dt {
  margin-top: 8px;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
}
.ability__extra dt code,
.ability__value code {
  text-transform: none;
  letter-spacing: 0;
  color: var(--hx-text-dim);
}
.ability__extra dd {
  margin: 4px 0 0;
}
.ability__value {
  display: inline-block;
  margin-right: 14px;
  color: var(--hx-cyan-1);
  font-variant-numeric: tabular-nums;
}

/* Skins: loading-screen art cards. */
.skins {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.skin {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.skin__art {
  display: block;
  aspect-ratio: 308 / 560;
  border: 1px solid var(--hx-gold-5);
  background: linear-gradient(180deg, var(--hx-slate), var(--hx-void));
  overflow: hidden;
}
.skin__art img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.skin:hover .skin__art {
  border-color: var(--hx-gold-3);
}
.skin__name {
  font-size: 0.84rem;
  line-height: 1.3;
  color: var(--hx-gold-1);
}
.skin__chromas {
  font-family: var(--hx-font-label);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  color: var(--hx-cyan-2);
  cursor: help;
}
.skin__featured {
  font-family: var(--hx-font-label);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  color: var(--hx-gold-3);
}

.tips {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}
.tips__title {
  margin: 0 0 8px;
  font-family: var(--hx-font-display);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--hx-cyan-1);
}
.tips__title--enemy {
  color: var(--hx-crimson);
}
.tips__list {
  margin: 0;
  padding-left: 18px;
  line-height: 1.6;
}
.tips__list li + li {
  margin-top: 6px;
}
.tips__list li::marker {
  color: var(--hx-gold-3);
}
.lore {
  margin: 0;
  line-height: 1.75;
  color: var(--hx-text);
}
.champion__source {
  margin: -4px 0 8px;
  font-size: 0.78rem;
  color: var(--hx-text-dim);
}

.ratings {
  margin: 0;
}
.rating {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 5px 0;
  font-size: 0.9rem;
}
.rating dt {
  color: var(--hx-text-muted);
}
.rating dd {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}
.rating__bar {
  display: flex;
  gap: 2px;
}
.rating__pip {
  width: 9px;
  height: 9px;
  border: 1px solid var(--hx-gold-5);
  transform: rotate(45deg) scale(0.8);
}
.rating__pip--on {
  border-color: var(--hx-gold-3);
  background: var(--hx-gold-3);
}
.rating__value {
  min-width: 1.2em;
  text-align: right;
  color: var(--hx-gold-1);
  font-variant-numeric: tabular-nums;
}
</style>
