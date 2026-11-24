<script setup lang="ts">
import { nextTick, shallowRef, useTemplateRef } from 'vue'
import { mdiDeleteOutline, mdiDotsVertical, mdiPencilOutline } from '@mdi/js'

import { TITLE_MAX_LENGTH, type ConversationSummary } from '@/api/types'
import { shortStamp } from '@/utils/dates'

const props = defineProps<{ conversation: ConversationSummary; active: boolean }>()
const emit = defineEmits<{ rename: [title: string]; remove: [] }>()

const editing = shallowRef(false)
const title = shallowRef('')
const input = useTemplateRef<HTMLInputElement>('input')

async function startEditing() {
  title.value = props.conversation.title
  editing.value = true
  await nextTick()
  input.value?.select()
}

function commit() {
  if (!editing.value) return
  editing.value = false
  const next = title.value.trim()
  if (next && next !== props.conversation.title) emit('rename', next)
}
</script>

<template>
  <div class="item" :class="{ 'item--active': active }">
    <form v-if="editing" class="item__edit" @submit.prevent="commit">
      <input
        ref="input"
        v-model="title"
        class="item__input"
        :maxlength="TITLE_MAX_LENGTH"
        aria-label="Nuovo titolo della conversazione"
        @blur="commit"
        @keydown.esc.prevent="editing = false"
      />
    </form>
    <RouterLink
      v-else
      :to="{ name: 'chat', params: { id: conversation.id } }"
      class="item__link"
      :aria-current="active ? 'page' : undefined"
    >
      <span class="item__title">{{ conversation.title }}</span>
      <span class="item__meta">
        {{ shortStamp(conversation.updated_at) }} · {{ conversation.message_count / 2 }}
        {{ conversation.message_count === 2 ? 'domanda' : 'domande' }}
      </span>
    </RouterLink>

    <VMenu v-if="!editing" location="bottom end">
      <template #activator="{ props: activator }">
        <VBtn
          v-bind="activator"
          :icon="mdiDotsVertical"
          size="x-small"
          class="item__menu"
          :aria-label="`Azioni per ${conversation.title}`"
        />
      </template>
      <VList density="compact" class="item__actions" bg-color="#010A13">
        <VListItem :prepend-icon="mdiPencilOutline" title="Rinomina" @click="startEditing" />
        <VListItem
          :prepend-icon="mdiDeleteOutline"
          title="Elimina"
          class="item__danger"
          @click="emit('remove')"
        />
      </VList>
    </VMenu>
  </div>
</template>

<style scoped>
.item {
  position: relative;
  display: flex;
  align-items: center;
  transition: background var(--hx-dur) var(--hx-ease);
}
.item:hover,
.item:focus-within {
  background: linear-gradient(90deg, rgba(200, 170, 110, 0.08), transparent);
}
.item--active {
  background: linear-gradient(90deg, rgba(200, 170, 110, 0.16), transparent);
}
.item--active::before {
  content: '';
  position: absolute;
  inset: 6px auto 6px 0;
  width: 2px;
  background: var(--hx-gold-2);
  box-shadow: 0 0 8px var(--hx-gold-2);
}
.item__link {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 8px 4px 8px 18px;
  color: var(--hx-text);
  text-decoration: none;
}
.item__title {
  overflow: hidden;
  font-size: 0.9rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.item--active .item__title {
  color: var(--hx-gold-1);
}
.item__meta {
  font-size: 0.72rem;
  color: var(--hx-text-dim);
  font-variant-numeric: tabular-nums;
}
.item__menu {
  margin-right: 6px;
  color: var(--hx-text-muted);
  opacity: 0;
}
.item:hover .item__menu,
.item:focus-within .item__menu,
.item--active .item__menu {
  opacity: 1;
}
@media (hover: none) {
  .item__menu {
    opacity: 1;
  }
}
.item__edit {
  flex: 1;
  padding: 6px 10px 6px 14px;
}
.item__input {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--hx-gold-3);
  background: var(--hx-void);
  color: var(--hx-gold-1);
  font: inherit;
  font-size: 0.9rem;
  outline: none;
}
.item__actions {
  border: 1px solid var(--hx-gold-4);
}
.item__danger {
  color: #f08c9b;
}
</style>
