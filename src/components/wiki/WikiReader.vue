<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { mdiArrowLeft, mdiCreation } from '@mdi/js'

import { readWikiPage } from '@/api/wiki'
import HexButton from '@/components/hextech/HexButton.vue'
import HexDivider from '@/components/hextech/HexDivider.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import HexLoader from '@/components/hextech/HexLoader.vue'
import { toMessage } from '@/composables/useResource'
import { useWikiLinks } from '@/composables/useWikiLinks'
import { useChatStore } from '@/stores/chat'
import { useWikiStore } from '@/stores/wiki'
import { entityRoute, isEntityKind } from '@/utils/entityRoutes'
import { sanitizeHtml } from '@/utils/markdown'

const props = defineProps<{ slug: string; showBack?: boolean }>()

const wiki = useWikiStore()
const chat = useChatStore()
const router = useRouter()
const { onClick } = useWikiLinks()

const html = shallowRef('')
const heading = shallowRef<string | null>(null)
const loading = shallowRef(false)
const error = shallowRef<string | null>(null)
const attempt = shallowRef(0)

const GROUP_LABELS: Record<string, string> = {
  champions: 'Campione',
  items: 'Oggetto',
  runes: 'Runa',
  'summoner-spells': "Incantesimo dell'evocatore",
  patches: 'Note della patch',
}

const page = computed(() => wiki.describe(props.slug))
const title = computed(() => heading.value ?? page.value.title)
const eyebrow = computed(() => {
  const { group, kind, version } = page.value
  const label = (group && GROUP_LABELS[group]) ?? 'Codex'
  return kind === 'fact' && version ? `${label} · Data Dragon ${version}` : label
})
const isOutdated = computed(
  () =>
    page.value.kind === 'fact' && !!wiki.latestVersion && page.value.version !== wiki.latestVersion,
)
const profile = computed(() => {
  const { kind, group } = page.value
  return kind === 'fact' && isEntityKind(group)
    ? entityRoute(group, props.slug.split('/').pop()!.replace(/\.md$/, ''))
    : null
})

/** Sanitizes the page and lifts its first <h1> into the reader header. */
function prepare(raw: string) {
  const doc = new DOMParser().parseFromString(sanitizeHtml(raw, props.slug), 'text/html')
  const h1 = doc.body.querySelector('h1')
  heading.value = h1?.textContent?.trim() || null
  h1?.remove()
  return doc.body.innerHTML
}

watch(
  [() => props.slug, attempt],
  async ([slug], _previous, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    loading.value = true
    error.value = null
    try {
      html.value = prepare(await readWikiPage(slug, controller.signal))
    } catch (reason) {
      if (controller.signal.aborted) return
      html.value = ''
      heading.value = null
      error.value = toMessage(reason)
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)

function askAboutPage() {
  chat.prefill(`Riassumimi la pagina “${title.value}” del Codex e dimmi i punti chiave.`)
  void router.push({ name: 'chat' })
}
</script>

<template>
  <article class="reader" :aria-busy="loading">
    <header class="reader__head">
      <VBtn
        v-if="showBack"
        :prepend-icon="mdiArrowLeft"
        :to="{ name: 'wiki' }"
        size="small"
        class="reader__back"
      >
        Indice
      </VBtn>
      <p class="hx-eyebrow">{{ eyebrow }}</p>
      <h1 class="reader__title hx-display">{{ title }}</h1>
      <div class="reader__actions">
        <HexButton variant="magic" size="sm" @click="askAboutPage">
          <template #icon><VIcon :icon="mdiCreation" size="16" /></template>
          Chiedi all'Oracolo
        </HexButton>
      </div>
      <p v-if="profile" class="reader__outdated">
        {{
          isOutdated
            ? `Pagina dati di una versione precedente (${page.version}).`
            : 'Questa è la pagina dati grezza.'
        }}
        <RouterLink :to="profile">Apri la scheda con stato attuale e storico</RouterLink>
      </p>
      <HexDivider class="reader__divider" />
    </header>

    <div v-if="loading" class="reader__state">
      <HexLoader label="Caricamento della pagina" />
    </div>

    <HexFrame v-else-if="error" tone="danger" class="reader__error">
      <p class="reader__error-title">Pagina non disponibile</p>
      <p class="hx-muted">{{ error }}</p>
      <HexButton size="sm" @click="attempt++">Riprova</HexButton>
    </HexFrame>

    <!-- Content is sanitized with DOMPurify in `prepare()` -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-else class="reader__body hx-prose" @click="onClick" v-html="html" />
  </article>
</template>

<style scoped>
.reader {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
}
.reader__head {
  padding-top: 8px;
}
.reader__back {
  margin: 0 0 12px -8px;
  color: var(--hx-gold-2);
}
.reader__title {
  margin: 6px 0 16px;
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  text-shadow: 0 2px 18px rgba(200, 170, 110, 0.18);
}
.reader__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.reader__outdated {
  margin: 16px 0 0;
  font-size: 0.88rem;
  color: var(--hx-text-muted);
}
.reader__outdated a {
  color: var(--hx-cyan-2);
}
.reader__divider {
  margin: 24px 0 28px;
}
.reader__state {
  display: flex;
  justify-content: center;
  padding: 64px 0;
}
.reader__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 20px 22px;
}
.reader__error p {
  margin: 0;
}
.reader__error-title {
  font-family: var(--hx-font-display);
  font-size: 1.1rem;
  color: var(--hx-gold-1);
}
.reader__body {
  font-size: 1.04rem;
}
</style>
