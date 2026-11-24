<script setup lang="ts">
import { computed } from 'vue'
import { useDisplay } from 'vuetify'

import HexCrest from '@/components/hextech/HexCrest.vue'
import WikiIndex from '@/components/wiki/WikiIndex.vue'
import WikiReader from '@/components/wiki/WikiReader.vue'

const props = defineProps<{ page?: string }>()

/** On large screens the Codex rail already shows the index. */
const { lgAndUp } = useDisplay()
const showIndex = computed(() => !lgAndUp.value && !props.page)
</script>

<template>
  <div class="wiki-view" :class="{ 'wiki-view--index': showIndex }" data-scroll-reset>
    <WikiReader v-if="page" :key="page" :slug="page" :show-back="!lgAndUp" />

    <section v-else-if="showIndex" class="wiki-view__index">
      <p class="hx-eyebrow">Codex</p>
      <h1 class="wiki-view__title hx-display">Il wiki della Landa</h1>
      <WikiIndex />
    </section>

    <section v-else class="wiki-view__placeholder">
      <HexCrest :size="64" />
      <h1 class="wiki-view__title hx-display">Il wiki della Landa</h1>
      <p class="hx-muted">
        Scegli una pagina dal Codex qui a destra, oppure cercala per titolo o contenuto.
      </p>
    </section>
  </div>
</template>

<style scoped>
.wiki-view {
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: clamp(16px, 4vw, 40px) clamp(14px, 4vw, 40px) 48px;
}
/* The index scrolls inside its own list, below the search field. */
.wiki-view--index {
  overflow: hidden;
  padding-bottom: 0;
}
.wiki-view__title {
  margin: 6px 0 12px;
  font-size: clamp(1.7rem, 4vw, 2.4rem);
}
.wiki-view__index {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  max-width: 720px;
  margin: 0 auto;
}
.wiki-view__index > .codex {
  flex: 1;
  min-height: 0;
}
.wiki-view__index :deep(.codex__search) {
  padding: 8px 0 12px;
}
.wiki-view__index :deep(.group__head),
.wiki-view__index :deep(.row) {
  padding-left: 4px;
}
.wiki-view__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 100%;
  text-align: center;
}
.wiki-view__placeholder p {
  max-width: 44ch;
}
</style>
