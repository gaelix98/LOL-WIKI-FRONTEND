<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import WikiIndex from '@/components/wiki/WikiIndex.vue'
import { useModesStore } from '@/stores/modes'
import { entityPagePath, kindFromSlug, modeFromQuery, MODE_QUERY } from '@/utils/entityRoutes'

const route = useRoute()
const modes = useModesStore()

/** Highlights the page shown in the reader, or the catalog page of the open profile. */
const activeSlug = computed(() => {
  const { name, params } = route
  if (name === 'wiki' && typeof params.page === 'string') return params.page
  const kind = typeof params.kind === 'string' ? kindFromSlug(params.kind) : undefined
  if (name === 'entity' && kind && typeof params.id === 'string') {
    const mode = modeFromQuery(route.query[MODE_QUERY])
    return modes.pathOf(kind, params.id, mode) ?? entityPagePath(kind, params.id, mode)
  }
  return undefined
})
</script>

<template>
  <VNavigationDrawer location="right" permanent :width="300" class="rail" color="transparent">
    <header class="rail__head">
      <span class="hx-eyebrow">Codex</span>
      <RouterLink :to="{ name: 'wiki' }" class="rail__all">Apri</RouterLink>
    </header>
    <WikiIndex :active-slug="activeSlug" class="rail__index" />
  </VNavigationDrawer>
</template>

<style scoped>
.rail {
  background: linear-gradient(180deg, rgba(1, 10, 19, 0.92), rgba(1, 10, 19, 0.98)) !important;
  border-left: 1px solid var(--hx-gold-5) !important;
}
.rail :deep(.v-navigation-drawer__content) {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.rail__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 0;
}
.rail__all {
  font-family: var(--hx-font-label);
  font-weight: 600;
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
  text-decoration: none;
}
.rail__all:hover {
  color: var(--hx-gold-1);
}
.rail__index {
  flex: 1;
  min-height: 0;
}
</style>
