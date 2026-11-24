<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'

import ChatComposer from '@/components/chat/ChatComposer.vue'
import ChatEmptyState from '@/components/chat/ChatEmptyState.vue'
import ChatThread from '@/components/chat/ChatThread.vue'
import HexButton from '@/components/hextech/HexButton.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import HexLoader from '@/components/hextech/HexLoader.vue'
import { useChampionsStore } from '@/stores/champions'
import { useChatStore } from '@/stores/chat'

const props = defineProps<{ id?: string }>()

const router = useRouter()
const chat = useChatStore()
const { draft } = storeToRefs(chat)
const roster = useChampionsStore()
void roster.load()

watch(
  () => props.id,
  (id) => (id ? chat.open(id) : chat.startNew()),
  { immediate: true },
)

async function submit(text?: string) {
  const result = chat.send(text)
  if (!result) return
  const id = await result
  // The first answer creates the conversation: give it a shareable URL.
  if (id && !props.id && chat.conversationId === id) {
    await router.replace({ name: 'chat', params: { id } })
  }
}

function retry(messageId: string) {
  void chat.retry(messageId)
}

const BASE_PROMPTS = [
  'Quali oggetti danno più velocità di attacco?',
  "Com'è cambiata la Giungla nelle ultime patch?",
] as const

/** Two champion prompts rotating daily, so the welcome screen reflects the real roster. */
const suggestions = computed(() => {
  const list = roster.champions
  if (list.length < 2) {
    return [...BASE_PROMPTS, 'Qual è il range di attacco di Ahri?', 'Quanto costa Trinity Force?']
  }
  const day = Math.floor(Date.now() / 86_400_000)
  const first = list[day % list.length]!
  const second = list[(day * 7 + 3) % list.length]!
  return [
    `Quali sono le abilità di ${first.name} e i loro cooldown?`,
    `Com'è cambiato ${second.name} nelle ultime patch?`,
    ...BASE_PROMPTS,
  ]
})
</script>

<template>
  <div class="chat-view">
    <div v-if="chat.opening" class="chat-view__state">
      <HexLoader label="Caricamento della conversazione" />
    </div>

    <div v-else-if="chat.openError" class="chat-view__state">
      <HexFrame tone="danger" class="chat-view__missing">
        <p class="chat-view__missing-title">Conversazione non disponibile</p>
        <p class="hx-muted">{{ chat.openError }}</p>
        <HexButton size="sm" :to="{ name: 'chat' }">Nuova chat</HexButton>
      </HexFrame>
    </div>

    <ChatEmptyState
      v-else-if="chat.isEmpty"
      :suggestions="suggestions"
      class="chat-view__welcome"
      @pick="submit"
    />

    <template v-else>
      <header v-if="chat.title" class="chat-view__head">
        <h1 class="chat-view__title">{{ chat.title }}</h1>
      </header>
      <ChatThread
        :messages="chat.messages"
        :thinking="chat.thinking"
        :busy="chat.pending"
        @retry="retry"
      />
    </template>

    <div class="chat-view__dock">
      <ChatComposer
        v-model="draft"
        :pending="chat.pending"
        :disabled="chat.opening || !!chat.openError"
        @submit="submit()"
        @cancel="chat.cancel"
      />
    </div>
  </div>
</template>

<style scoped>
.chat-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.chat-view__welcome {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.chat-view__state {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 24px;
}
.chat-view__missing {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  max-width: 460px;
  padding: 20px 22px;
}
.chat-view__missing p {
  margin: 0;
}
.chat-view__missing-title {
  font-family: var(--hx-font-display);
  font-size: 1.1rem;
  color: var(--hx-gold-1);
}
.chat-view__head {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 16px clamp(12px, 3vw, 24px) 0;
}
.chat-view__title {
  margin: 0;
  overflow: hidden;
  font-family: var(--hx-font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--hx-gold-2);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.chat-view__dock {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 8px clamp(12px, 3vw, 24px) 12px;
}
</style>
