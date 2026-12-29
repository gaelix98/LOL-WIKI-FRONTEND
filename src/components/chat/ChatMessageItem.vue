<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { mdiCheck, mdiContentCopy, mdiRefresh } from '@mdi/js'

import HexButton from '@/components/hextech/HexButton.vue'
import HexCrest from '@/components/hextech/HexCrest.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import { useWikiLinks } from '@/composables/useWikiLinks'
import type { ChatMessage } from '@/stores/chat'
import { useWikiStore } from '@/stores/wiki'
import { renderMarkdown, sectionAnchor } from '@/utils/markdown'

const props = defineProps<{ message: ChatMessage; retryDisabled?: boolean }>()
const emit = defineEmits<{ retry: [id: string] }>()

const wiki = useWikiStore()
const { onClick } = useWikiLinks()

const isUser = computed(() => props.message.role === 'user')
const html = computed(() =>
  isUser.value || props.message.error
    ? ''
    : renderMarkdown(props.message.content, props.message.sources),
)
const sources = computed(() =>
  props.message.sources.map((source) => {
    const page = wiki.describe(source.path)
    const anchor = source.section ? sectionAnchor(source.section) : ''
    const target = anchor ? `${source.path}#${anchor}` : source.path
    const detail = [
      source.section || undefined,
      page.kind === 'fact' && page.version ? `Data Dragon ${page.version}` : undefined,
    ]
      .filter(Boolean)
      .join(' · ')
    return {
      ...source,
      title: page.title,
      detail: detail || undefined,
      to: wiki.routeFor(target),
      tooltip: source.section ? `${source.path} — ${source.section}` : source.path,
    }
  }),
)
const time = computed(() =>
  new Date(props.message.created_at).toLocaleTimeString('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
  }),
)

const copied = shallowRef(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.message.content)
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    // Clipboard blocked (insecure context / permissions): nothing to do.
  }
}
</script>

<template>
  <div v-if="isUser" class="msg msg--user" :class="{ 'msg--sending': message.local }">
    <p class="msg__user-text">{{ message.content }}</p>
    <span class="msg__time">{{ time }}</span>
  </div>

  <HexFrame v-else-if="message.error" tone="danger" class="msg msg--oracle msg--error">
    <header class="msg__head">
      <span class="hx-eyebrow msg__who msg__who--error">Nessuna risposta</span>
      <span class="msg__time">{{ time }}</span>
    </header>
    <p class="msg__error-text">{{ message.error }}</p>
    <HexButton size="sm" :disabled="retryDisabled" @click="emit('retry', message.id)">
      <template #icon><VIcon :icon="mdiRefresh" size="16" /></template>
      Riprova
    </HexButton>
  </HexFrame>

  <HexFrame v-else class="msg msg--oracle">
    <header class="msg__head">
      <HexCrest :size="22" />
      <span class="hx-eyebrow msg__who">Oracolo</span>
      <span class="msg__time">{{ time }}</span>
      <VBtn
        :icon="copied ? mdiCheck : mdiContentCopy"
        size="x-small"
        class="msg__copy"
        :aria-label="copied ? 'Risposta copiata' : 'Copia risposta'"
        @click="copy"
      />
    </header>

    <!-- Markdown is rendered and sanitized by renderMarkdown() -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div class="msg__body hx-prose" @click="onClick" v-html="html" />

    <footer v-if="sources.length" class="msg__sources">
      <span class="msg__sources-label">Fonti</span>
      <RouterLink
        v-for="source in sources"
        :key="source.number"
        :to="source.to"
        class="source"
        :title="source.tooltip"
      >
        <span class="source__number">{{ source.number }}</span>
        {{ source.title }}
        <span v-if="source.detail" class="source__detail">{{ source.detail }}</span>
      </RouterLink>
    </footer>
  </HexFrame>
</template>

<style scoped>
.msg {
  max-width: 100%;
}

/* ---------- Summoner (user) ---------- */
.msg--user {
  align-self: flex-end;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  max-width: min(78%, 620px);
}
.msg__user-text {
  margin: 0;
  padding: 10px 16px;
  background: linear-gradient(180deg, #1e2328 0%, #171c21 100%);
  border: 1px solid var(--hx-gold-5);
  border-right: 2px solid var(--hx-gold-3);
  color: var(--hx-gold-1);
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.msg--sending {
  opacity: 0.75;
}

/* ---------- Oracle (assistant) ---------- */
.msg--oracle {
  align-self: stretch;
  padding: 14px 20px 18px;
}
.msg__head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.msg__who {
  color: var(--hx-gold-2);
}
.msg__who--error {
  color: #f08c9b;
}
.msg__time {
  font-size: 0.74rem;
  color: var(--hx-text-dim);
  font-variant-numeric: tabular-nums;
}
.msg__copy {
  margin: -6px -8px -6px auto;
  color: var(--hx-text-muted);
}
.msg__copy :deep(.v-icon) {
  font-size: 16px;
}
.msg__copy:hover {
  color: var(--hx-gold-1);
}

.msg__error-text {
  margin: 0 0 14px;
  color: var(--hx-text-muted);
}

.msg__sources {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(70, 55, 20, 0.7);
}
.msg__sources-label {
  margin-right: 4px;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--hx-text-dim);
}
.source {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px 3px 4px;
  border: 1px solid var(--hx-gold-5);
  background: rgba(1, 10, 19, 0.6);
  color: var(--hx-gold-2);
  font-size: 0.82rem;
  text-decoration: none;
  transition:
    border-color var(--hx-dur) var(--hx-ease),
    color var(--hx-dur) var(--hx-ease);
}
.source__number {
  min-width: 18px;
  height: 18px;
  display: inline-grid;
  place-items: center;
  border: 1px solid var(--hx-gold-4);
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.72rem;
  color: var(--hx-gold-1);
}
.source__detail {
  font-size: 0.72rem;
  color: var(--hx-text-dim);
}
.source:hover {
  border-color: var(--hx-gold-3);
  color: var(--hx-gold-1);
}

.msg__body :deep(.cites) {
  display: inline-flex;
  gap: 2px;
  margin-left: 2px;
  vertical-align: super;
  line-height: 1;
}
.msg__body :deep(.cite) {
  display: inline-grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 3px;
  border: 1px solid var(--hx-gold-4);
  background: rgba(1, 10, 19, 0.7);
  font-family: var(--hx-font-label);
  font-size: 0.66rem;
  font-weight: 700;
  color: var(--hx-gold-1);
  text-decoration: none;
}
.msg__body :deep(.cite:hover) {
  border-color: var(--hx-gold-1);
  color: var(--hx-gold-1);
}

@media (max-width: 599.98px) {
  .msg--user {
    max-width: 88%;
  }
  .msg--oracle {
    padding: 12px 14px 16px;
  }
}
</style>
