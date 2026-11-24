<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { mdiMagnify } from '@mdi/js'

import type { ConversationSummary } from '@/api/types'
import HexButton from '@/components/hextech/HexButton.vue'
import HexLoader from '@/components/hextech/HexLoader.vue'
import { toMessage } from '@/composables/useResource'
import { useChatStore } from '@/stores/chat'
import { useConversationsStore } from '@/stores/conversations'
import { groupByRecency } from '@/utils/dates'
import HistoryItem from './HistoryItem.vue'

/** Only used below the `lg` breakpoint, where the drawer is temporary. */
const open = defineModel<boolean>('open', { default: false })

const { lgAndUp } = useDisplay()
const router = useRouter()
const chat = useChatStore()
const conversations = useConversationsStore()

const query = shallowRef<string | null>('')
const notice = shallowRef<string | null>(null)
const pendingDelete = shallowRef<ConversationSummary | null>(null)
const deleting = shallowRef(false)

onMounted(() => void conversations.load())

let timer: ReturnType<typeof setTimeout> | undefined
watch(query, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => void conversations.load(value ?? ''), 250)
})

const groups = computed(() => groupByRecency(conversations.items, (item) => item.updated_at))
const searching = computed(() => Boolean(query.value?.trim()))

async function rename(conversation: ConversationSummary, title: string) {
  try {
    await conversations.rename(conversation.id, title)
  } catch (reason) {
    notice.value = `Rinomina non riuscita: ${toMessage(reason)}`
  }
}

async function confirmDelete() {
  const target = pendingDelete.value
  if (!target) return
  deleting.value = true
  try {
    await conversations.remove(target.id)
    if (chat.conversationId === target.id) await router.push({ name: 'chat' })
    notice.value = 'Conversazione eliminata.'
    pendingDelete.value = null
  } catch (reason) {
    notice.value = `Eliminazione non riuscita: ${toMessage(reason)}`
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <VNavigationDrawer
    :model-value="lgAndUp || open"
    :permanent="lgAndUp"
    :temporary="!lgAndUp"
    location="left"
    :width="280"
    class="history"
    color="transparent"
    aria-label="Cronologia delle conversazioni"
    :inert="!lgAndUp && !open"
    @update:model-value="open = $event"
  >
    <header class="history__head">
      <span class="hx-eyebrow">Cronologia</span>
    </header>
    <div class="history__actions">
      <VTextField
        v-model="query"
        :prepend-inner-icon="mdiMagnify"
        placeholder="Cerca per titolo"
        aria-label="Cerca nelle conversazioni"
        hide-details
        clearable
        density="compact"
        maxlength="200"
      />
    </div>

    <div class="history__body">
      <div
        v-if="conversations.status === 'loading' && !conversations.items.length"
        class="history__state"
      >
        <HexLoader label="Caricamento delle conversazioni" />
      </div>
      <div v-else-if="conversations.status === 'error'" class="history__state">
        <p class="history__note history__note--error">{{ conversations.error }}</p>
        <VBtn
          size="small"
          color="primary"
          variant="outlined"
          @click="conversations.load(query ?? '')"
        >
          Riprova
        </VBtn>
      </div>
      <p v-else-if="!conversations.items.length" class="history__note">
        {{
          searching
            ? 'Nessuna conversazione con questo titolo.'
            : 'Le tue conversazioni appariranno qui dopo la prima domanda.'
        }}
      </p>

      <section v-for="group in groups" :key="group.label" class="history__group">
        <h2 class="history__label">{{ group.label }}</h2>
        <HistoryItem
          v-for="conversation in group.items"
          :key="conversation.id"
          :conversation="conversation"
          :active="conversation.id === chat.conversationId"
          @rename="rename(conversation, $event)"
          @remove="pendingDelete = conversation"
        />
      </section>
    </div>
  </VNavigationDrawer>

  <VDialog
    :model-value="pendingDelete !== null"
    max-width="420"
    @update:model-value="!$event && (pendingDelete = null)"
  >
    <div class="confirm">
      <p class="confirm__title">Eliminare la conversazione?</p>
      <p class="hx-muted">
        “{{ pendingDelete?.title }}” e tutte le sue risposte verranno rimosse definitivamente.
      </p>
      <div class="confirm__actions">
        <VBtn :disabled="deleting" @click="pendingDelete = null">Annulla</VBtn>
        <HexButton size="sm" :loading="deleting" @click="confirmDelete">Elimina</HexButton>
      </div>
    </div>
  </VDialog>

  <VSnackbar
    :model-value="notice !== null"
    :timeout="4000"
    location="top"
    class="history__notice"
    @update:model-value="!$event && (notice = null)"
  >
    {{ notice }}
  </VSnackbar>
</template>

<style scoped>
.history {
  background: linear-gradient(180deg, rgba(1, 10, 19, 0.94), rgba(1, 10, 19, 0.99)) !important;
  border-right: 1px solid var(--hx-gold-5) !important;
}
.history :deep(.v-navigation-drawer__content) {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.history__head {
  padding: 16px 16px 0;
}
.history__actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px 14px 4px;
}
.history__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 16px;
}
.history__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 16px;
}
.history__note {
  margin: 0;
  padding: 12px 16px;
  font-size: 0.86rem;
  color: var(--hx-text-muted);
}
.history__note--error {
  color: #f08c9b;
}
.history__group {
  margin-top: 8px;
}
.history__label {
  margin: 0;
  padding: 8px 16px 4px;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--hx-text-dim);
}
.confirm {
  padding: 20px 22px;
  background: var(--hx-void);
  border: 1px solid var(--hx-gold-4);
}
.confirm p {
  margin: 0 0 8px;
}
.confirm__title {
  font-family: var(--hx-font-display);
  font-size: 1.1rem;
  color: var(--hx-gold-1);
}
.confirm__actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
}
.history__notice :deep(.v-snackbar__wrapper) {
  background: var(--hx-void);
  border: 1px solid var(--hx-gold-4);
  color: var(--hx-text);
}
</style>
