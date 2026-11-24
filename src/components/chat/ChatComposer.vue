<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { mdiClose, mdiSendVariantOutline } from '@mdi/js'
import { useDisplay } from 'vuetify'

import { QUESTION_MAX_LENGTH } from '@/api/types'
import HexButton from '@/components/hextech/HexButton.vue'

const draft = defineModel<string>({ required: true })
const props = defineProps<{ pending: boolean; disabled?: boolean }>()
const emit = defineEmits<{ submit: []; cancel: [] }>()

const field = useTemplateRef<{ focus: () => void }>('field')
const { mdAndUp } = useDisplay()

const length = computed(() => draft.value.trim().length)
const tooLong = computed(() => length.value > QUESTION_MAX_LENGTH)
const canSend = computed(
  () => length.value > 0 && !tooLong.value && !props.pending && !props.disabled,
)
const showCounter = computed(() => draft.value.length > QUESTION_MAX_LENGTH * 0.8)
const placeholder = computed(() =>
  mdAndUp.value
    ? "Chiedi all'Oracolo: campioni, oggetti, rune, note delle patch…"
    : "Chiedi all'Oracolo…",
)

function submit() {
  if (canSend.value) emit('submit')
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  // On touch keyboards Enter inserts a newline; the button sends.
  if (!mdAndUp.value) return
  event.preventDefault()
  submit()
}

function focus() {
  field.value?.focus()
}

onMounted(() => {
  if (mdAndUp.value || draft.value) focus()
})

defineExpose({ focus })
</script>

<template>
  <form class="composer" @submit.prevent="submit">
    <div class="composer__field" :class="{ 'composer__field--error': tooLong }">
      <VTextarea
        ref="field"
        v-model="draft"
        :rows="1"
        :max-rows="6"
        auto-grow
        variant="plain"
        hide-details
        :placeholder="placeholder"
        aria-label="La tua domanda"
        class="composer__input"
        @keydown="onKeydown"
      />
      <span v-if="showCounter" class="composer__counter" :class="{ 'is-over': tooLong }">
        {{ draft.length }}/{{ QUESTION_MAX_LENGTH }}
      </span>
    </div>

    <HexButton
      v-if="pending"
      variant="magic"
      size="lg"
      class="composer__action"
      @click="emit('cancel')"
    >
      <template #icon><VIcon :icon="mdiClose" size="18" /></template>
      <span class="composer__action-label">Annulla</span>
    </HexButton>
    <HexButton v-else type="submit" size="lg" :disabled="!canSend" class="composer__action">
      <template #icon><VIcon :icon="mdiSendVariantOutline" size="18" /></template>
      <span class="composer__action-label">Chiedi</span>
    </HexButton>
  </form>
  <p class="composer__hint" :class="{ 'is-error': tooLong }">
    <template v-if="tooLong">
      La domanda supera {{ QUESTION_MAX_LENGTH }} caratteri: accorciala per inviarla.
    </template>
    <template v-else-if="mdAndUp">Invio per chiedere · Maiusc+Invio per andare a capo</template>
  </p>
</template>

<style scoped>
.composer {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}
.composer__field {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: 0 14px;
  background: rgba(1, 10, 19, 0.92);
  border: 1px solid var(--hx-gold-5);
  box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.7);
  transition:
    border-color var(--hx-dur) var(--hx-ease),
    box-shadow var(--hx-dur) var(--hx-ease);
}
.composer__field:focus-within {
  border-color: var(--hx-gold-3);
  box-shadow:
    inset 0 0 12px rgba(0, 0, 0, 0.7),
    0 0 0 1px rgba(200, 155, 60, 0.25),
    0 0 18px rgba(200, 155, 60, 0.12);
}
.composer__field--error {
  border-color: var(--hx-crimson);
}
.composer__input :deep(.v-field__input) {
  --v-field-input-padding-top: 11px;
  --v-field-input-padding-bottom: 11px;
  min-height: 46px;
  font-size: 1rem;
  line-height: 1.5;
  color: var(--hx-gold-1);
}
.composer__input :deep(textarea::placeholder) {
  color: var(--hx-text-dim);
  opacity: 1;
}
.composer__counter {
  position: absolute;
  right: 10px;
  bottom: 4px;
  font-size: 0.72rem;
  color: var(--hx-text-muted);
  font-variant-numeric: tabular-nums;
}
.composer__counter.is-over {
  color: var(--hx-crimson);
}
.composer__action {
  flex: none;
}
.composer__hint {
  min-height: 1.2em;
  margin: 8px 2px 0;
  font-size: 0.74rem;
  color: var(--hx-text-dim);
}
.composer__hint.is-error {
  color: #f08c9b;
}

@media (max-width: 599.98px) {
  .composer {
    gap: 8px;
  }
  .composer__action :deep(.hx-btn__face) {
    padding: 0 0.9em;
  }
  .composer__action-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
}
</style>
