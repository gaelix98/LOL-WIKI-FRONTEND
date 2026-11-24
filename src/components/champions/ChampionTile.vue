<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'

import type { Champion } from '@/api/types'

import { entityRoute } from '@/utils/entityRoutes'

const props = defineProps<{ champion: Champion; portrait?: string }>()

const failed = shallowRef(false)
watch(
  () => props.portrait,
  () => (failed.value = false),
)

const showImage = computed(() => Boolean(props.portrait) && !failed.value)
const monogram = computed(() =>
  props.champion.name
    .replace(/[^\p{L}\s]/gu, '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
)
</script>

<template>
  <RouterLink :to="entityRoute('champions', champion.id)" class="tile">
    <span class="tile__portrait">
      <img
        v-if="showImage"
        :src="portrait"
        alt=""
        loading="lazy"
        decoding="async"
        width="120"
        height="120"
        class="tile__img"
        @error="failed = true"
      />
      <span v-else class="tile__monogram" aria-hidden="true">{{ monogram }}</span>
    </span>
    <span class="tile__name">{{ champion.name }}</span>
    <span v-if="champion.title" class="tile__title">{{ champion.title }}</span>
  </RouterLink>
</template>

<style scoped>
.tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 0;
  border: 0;
  color: inherit;
  text-decoration: none;
}
.tile__portrait {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border: 1px solid var(--hx-gold-4);
  background: radial-gradient(circle at 50% 35%, #1b3a4a 0%, var(--hx-abyss) 70%);
  box-shadow: inset 0 0 0 1px rgba(1, 10, 19, 0.9);
  transition:
    border-color var(--hx-dur) var(--hx-ease),
    box-shadow var(--hx-dur) var(--hx-ease);
}
.tile__portrait::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 55%, rgba(1, 10, 19, 0.55));
  pointer-events: none;
}
.tile__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.06);
  filter: saturate(0.9) brightness(0.92);
  transition:
    transform 260ms var(--hx-ease),
    filter 260ms var(--hx-ease);
}
.tile__monogram {
  font-family: var(--hx-font-display);
  font-weight: 700;
  font-size: 1.6rem;
  letter-spacing: 0.06em;
  color: var(--hx-gold-2);
}
.tile__name {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--hx-gold-1);
}
.tile__title {
  max-width: 100%;
  margin-top: -4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.72rem;
  color: var(--hx-text-muted);
}
.tile:hover .tile__portrait,
.tile:focus-visible .tile__portrait {
  border-color: var(--hx-gold-1);
  box-shadow:
    inset 0 0 0 1px rgba(1, 10, 19, 0.9),
    0 0 16px rgba(200, 170, 110, 0.35);
}
.tile:hover .tile__img {
  transform: scale(1.14);
  filter: saturate(1.05) brightness(1.05);
}
.tile:focus-visible {
  outline: none;
}
</style>
