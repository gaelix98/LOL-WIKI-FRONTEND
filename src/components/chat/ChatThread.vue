<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue'

import HexLoader from '@/components/hextech/HexLoader.vue'
import type { ChatMessage } from '@/stores/chat'
import ChatMessageItem from './ChatMessageItem.vue'

const props = defineProps<{
  messages: readonly ChatMessage[]
  /** The answer for this thread is on its way. */
  thinking: boolean
  /** Any question is in flight (retries are disabled). */
  busy: boolean
}>()
const emit = defineEmits<{ retry: [id: string] }>()

const scroller = useTemplateRef<HTMLElement>('scroller')

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

watch(
  () => [props.messages.length, props.thinking] as const,
  async (_value, previous) => {
    await nextTick()
    scroller.value?.scrollTo({
      top: scroller.value.scrollHeight,
      behavior: previous && !prefersReducedMotion() ? 'smooth' : 'auto',
    })
  },
  { immediate: true, flush: 'post' },
)
</script>

<template>
  <div ref="scroller" class="thread">
    <div class="thread__inner" role="log" aria-live="polite" aria-label="Conversazione">
      <ChatMessageItem
        v-for="message in messages"
        :key="message.id"
        :message="message"
        :retry-disabled="busy"
        @retry="emit('retry', $event)"
      />
      <div v-if="thinking" class="thread__thinking">
        <HexLoader label="L'Oracolo sta consultando il Codex" />
        <span class="thread__thinking-text">Consultando il Codex…</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.thread {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-mask-image: linear-gradient(180deg, transparent 0, #000 20px);
  mask-image: linear-gradient(180deg, transparent 0, #000 20px);
}
.thread__inner {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 28px clamp(12px, 3vw, 24px) 20px;
}
.thread__thinking {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 4px;
}
.thread__thinking-text {
  font-family: var(--hx-font-label);
  font-weight: 600;
  font-size: 0.82rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--hx-cyan-2);
}
</style>
