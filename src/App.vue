<script setup lang="ts">
import { shallowRef, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

import HistoryDrawer from '@/components/history/HistoryDrawer.vue'
import AppBottomNav from '@/components/shell/AppBottomNav.vue'
import AppTopBar from '@/components/shell/AppTopBar.vue'
import CodexRail from '@/components/shell/CodexRail.vue'
import { useChatStore } from '@/stores/chat'

const { mdAndUp, lgAndUp } = useDisplay()
const chat = useChatStore()
const route = useRoute()
const router = useRouter()

const historyOpen = shallowRef(false)
const content = useTemplateRef<HTMLDivElement>('content')

// Views own their scroll areas; reset them when navigating between pages of the same view.
watch(
  () => route.fullPath,
  () =>
    content.value
      ?.querySelectorAll<HTMLElement>('[data-scroll-reset]')
      .forEach((element) => element.scrollTo({ top: 0, left: 0 })),
  { flush: 'post' },
)

// The temporary drawer closes once the user picks a destination.
watch(
  () => route.fullPath,
  () => (historyOpen.value = false),
)

function startNewChat() {
  chat.prefill('')
  chat.startNew()
  historyOpen.value = false
  void router.push({ name: 'chat' })
}
</script>

<template>
  <VApp>
    <div class="backdrop" aria-hidden="true" />
    <a href="#main" class="skip-link">Vai al contenuto</a>

    <AppTopBar @new-chat="startNewChat" @toggle-history="historyOpen = !historyOpen" />
    <HistoryDrawer v-model:open="historyOpen" />
    <CodexRail v-if="lgAndUp" />

    <VMain id="main" class="main">
      <div ref="content" class="main__content">
        <RouterView v-slot="{ Component, route }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="route.name" />
          </Transition>
        </RouterView>
      </div>
    </VMain>

    <AppBottomNav v-if="!mdAndUp" />
  </VApp>
</template>

<style scoped>
/* Client-style ambient backdrop: hextech haze, gold warmth, faint hex lattice. */
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(1200px 700px at 8% -10%, rgba(0, 90, 130, 0.32), transparent 60%),
    radial-gradient(900px 600px at 105% 110%, rgba(120, 90, 40, 0.18), transparent 60%),
    radial-gradient(600px 400px at 50% 50%, rgba(10, 50, 60, 0.18), transparent 70%),
    linear-gradient(180deg, #010a13 0%, #061321 55%, #010a13 100%);
}
.backdrop::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.07;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='98' viewBox='0 0 56 98'%3E%3Cpath d='M28 0 56 16v33L28 65 0 49V16Z M28 65v33' fill='none' stroke='%23C8AA6E' stroke-width='1'/%3E%3C/svg%3E");
  background-size: 56px 98px;
  -webkit-mask-image: radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%);
  mask-image: radial-gradient(ellipse at 50% 30%, #000 0%, transparent 70%);
}
.main {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
}
.main__content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}
.main__content > :deep(*) {
  flex: 1;
  min-height: 0;
}
.skip-link {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: 3000;
  padding: 8px 14px;
  background: var(--hx-slate);
  border: 1px solid var(--hx-gold-3);
  color: var(--hx-gold-1);
  transform: translateY(-200%);
}
.skip-link:focus {
  transform: none;
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity 160ms var(--hx-ease),
    transform 160ms var(--hx-ease);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.page-leave-to {
  opacity: 0;
}
</style>
