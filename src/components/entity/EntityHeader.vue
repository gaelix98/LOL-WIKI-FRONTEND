<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { mdiCreation, mdiFileDocumentOutline } from '@mdi/js'

import type { Entity } from '@/api/types'
import HexButton from '@/components/hextech/HexButton.vue'
import { entityArt } from '@/composables/useDataDragon'
import { KIND_LABELS } from '@/utils/entityRoutes'

const props = defineProps<{ entity: Entity; subtitle?: string; tags: readonly string[] }>()
const emit = defineEmits<{ ask: [] }>()

/** Backend-resolved images (client art when imported); Data Dragon patterns as a fallback. */
const art = computed(() => {
  const media = props.entity.current.media
  const fallback = entityArt(
    props.entity.kind,
    props.entity.id,
    props.entity.current.version,
    props.entity.current.facts,
  )
  if (!media) return { ...fallback, iconFallback: undefined }
  return {
    icon: media.icon ?? fallback.icon,
    splash: props.entity.kind === 'champions' ? (media.splash ?? fallback.splash) : undefined,
    iconFallback: media.fallback_icon ?? undefined,
  }
})
const splashFailed = shallowRef(false)
const iconFailed = shallowRef(false)
const useIconFallback = shallowRef(false)
const iconSrc = computed(() =>
  useIconFallback.value && art.value.iconFallback ? art.value.iconFallback : art.value.icon,
)

function onIconError() {
  if (!useIconFallback.value && art.value.iconFallback) useIconFallback.value = true
  else iconFailed.value = true
}

const modeLabel = computed(() => (props.entity.mode ? ` · ${props.entity.game_mode}` : ''))

/** The entity is missing from the live (or latest) catalog: its facts come from an older version. */
const isOutdated = computed(
  () =>
    props.entity.current.version !==
    (props.entity.current.live_version ?? props.entity.current.latest_catalog),
)
const liveLabel = computed(() => {
  const { realm, live_version, version } = props.entity.current
  return realm && live_version === version ? ` · live ${realm.toUpperCase()}` : ''
})
const monogram = computed(() =>
  props.entity.name
    .replace(/[^\p{L}\s]/gu, '')
    .slice(0, 2)
    .toUpperCase(),
)
</script>

<template>
  <header class="head" :class="{ 'head--splash': art.splash && !splashFailed }">
    <img
      v-if="art.splash && !splashFailed"
      :src="art.splash"
      alt=""
      class="head__splash"
      decoding="async"
      fetchpriority="high"
      @error="splashFailed = true"
    />
    <div class="head__inner">
      <span class="head__icon">
        <img
          v-if="iconSrc && !iconFailed"
          :src="iconSrc"
          alt=""
          width="88"
          height="88"
          @error="onIconError"
        />
        <span v-else aria-hidden="true">{{ monogram }}</span>
      </span>
      <div class="head__text">
        <p class="hx-eyebrow">
          {{ KIND_LABELS[entity.kind] }}{{ modeLabel }} · Data Dragon {{ entity.current.version
          }}{{ liveLabel }}
        </p>
        <h1 class="head__name hx-display">{{ entity.name }}</h1>
        <p v-if="subtitle" class="head__subtitle">{{ subtitle }}</p>
        <ul v-if="tags.length" class="head__tags" aria-label="Ruoli">
          <li v-for="tag in tags" :key="tag">{{ tag }}</li>
        </ul>
      </div>
      <div class="head__actions">
        <HexButton variant="magic" size="sm" @click="emit('ask')">
          <template #icon><VIcon :icon="mdiCreation" size="16" /></template>
          Chiedi all'Oracolo
        </HexButton>
        <VBtn
          :to="{ name: 'wiki', params: { page: entity.current.path } }"
          :prepend-icon="mdiFileDocumentOutline"
          size="small"
          class="head__source"
        >
          Pagina sorgente
        </VBtn>
      </div>
    </div>
    <p v-if="isOutdated" class="head__notice">
      Non è presente nel catalogo live ({{
        entity.current.live_version ?? entity.current.latest_catalog
      }}): mostra lo stato della versione {{ entity.current.version }}.
    </p>
  </header>
</template>

<style scoped>
.head {
  position: relative;
  isolation: isolate;
  margin: 0 calc(-1 * clamp(14px, 4vw, 40px));
  padding: clamp(20px, 4vw, 40px) clamp(14px, 4vw, 40px) 24px;
  overflow: hidden;
}
.head--splash {
  padding-top: clamp(120px, 22vw, 260px);
}
.head__splash {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 18%;
  opacity: 0.72;
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 35%, transparent 100%);
  mask-image: linear-gradient(180deg, #000 0%, #000 35%, transparent 100%);
}
.head--splash::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(90deg, rgba(1, 10, 19, 0.85) 0%, rgba(1, 10, 19, 0.2) 60%, transparent 100%),
    linear-gradient(180deg, transparent 45%, var(--hx-void) 100%);
}
.head__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px 22px;
}
.head__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 88px;
  height: 88px;
  overflow: hidden;
  border: 2px solid var(--hx-gold-3);
  background: var(--hx-abyss);
  box-shadow:
    0 0 0 1px var(--hx-void),
    0 8px 24px rgba(0, 0, 0, 0.6);
  font-family: var(--hx-font-display);
  font-size: 1.6rem;
  color: var(--hx-gold-2);
}
.head__icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.head__text {
  flex: 1 1 280px;
  /* Keeps long single-word names whole: the actions wrap below instead of overlapping. */
  min-width: min(100%, min-content);
}
.head__text p {
  margin: 0;
}
.head__name {
  margin: 4px 0 2px;
  font-size: clamp(2rem, 5vw, 3.4rem);
  overflow-wrap: break-word;
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.8);
}
.head__subtitle {
  font-family: var(--hx-font-display);
  font-size: 1.05rem;
  color: var(--hx-gold-2);
}
.head__subtitle::first-letter {
  text-transform: uppercase;
}
.head__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}
.head__tags li {
  padding: 2px 10px;
  border: 1px solid var(--hx-gold-4);
  background: rgba(1, 10, 19, 0.7);
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hx-gold-1);
}
.head__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.head__source {
  color: var(--hx-text-muted);
}
.head__notice {
  margin: 16px 0 0;
  padding: 8px 12px;
  border-left: 2px solid var(--hx-crimson);
  background: rgba(232, 64, 87, 0.08);
  font-size: 0.88rem;
  color: var(--hx-text);
}
</style>
