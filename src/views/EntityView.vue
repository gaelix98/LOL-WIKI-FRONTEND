<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ChampionState from '@/components/entity/ChampionState.vue'
import EntityHeader from '@/components/entity/EntityHeader.vue'
import EntityHistory from '@/components/entity/EntityHistory.vue'
import GenericState from '@/components/entity/GenericState.vue'
import ItemState from '@/components/entity/ItemState.vue'
import HexButton from '@/components/hextech/HexButton.vue'
import HexFrame from '@/components/hextech/HexFrame.vue'
import HexLoader from '@/components/hextech/HexLoader.vue'
import { useDataDragon } from '@/composables/useDataDragon'
import { useEntity } from '@/composables/useEntity'
import { useChatStore } from '@/stores/chat'
import { useWikiStore } from '@/stores/wiki'
import { kindFromSlug, modeFromQuery, MODE_QUERY } from '@/utils/entityRoutes'

const props = defineProps<{ kind: string; id: string }>()

const route = useRoute()
const router = useRouter()
const chat = useChatStore()
const wiki = useWikiStore()
const dragon = useDataDragon()
void wiki.load()

const apiKind = computed(() => kindFromSlug(props.kind))
const mode = computed(() => modeFromQuery(route.query[MODE_QUERY]))
const { entity, loading, error, reload } = useEntity(apiKind, () => props.id, mode)

/** Italian title and roles for standard champions; the wiki stores en_US data. */
const italian = computed(() =>
  entity.value?.kind === 'champions' && !entity.value.mode
    ? dragon.infoFor(entity.value.id)
    : undefined,
)
const subtitle = computed(
  () => italian.value?.title ?? (entity.value?.current.facts.Title as string | undefined),
)
const tags = computed(
  () => italian.value?.tags ?? (entity.value?.current.facts.Tags as string[] | undefined) ?? [],
)

watch(
  () => entity.value?.name,
  (name) => {
    if (name) document.title = `${name} · LoL Knowledge Wiki`
  },
)

function ask() {
  const current = entity.value
  if (!current) return
  chat.prefill(
    current.kind === 'champions'
      ? `Com'è cambiato ${current.name} nelle ultime patch e qual è il suo stato attuale?`
      : `Che cosa fa ${current.name} e com'è cambiato nelle ultime patch?`,
  )
  void router.push({ name: 'chat' })
}
</script>

<template>
  <div class="entity-view" data-scroll-reset>
    <div class="entity-view__inner">
      <div v-if="loading" class="entity-view__state">
        <HexLoader label="Caricamento della scheda" />
      </div>

      <HexFrame v-else-if="error || !entity" tone="danger" class="entity-view__error">
        <p class="entity-view__error-title">Scheda non disponibile</p>
        <p class="hx-muted">{{ error }}</p>
        <HexButton size="sm" @click="reload">Riprova</HexButton>
      </HexFrame>

      <article v-else class="entity-view__article">
        <EntityHeader :entity="entity" :subtitle="subtitle" :tags="tags" @ask="ask" />

        <div class="entity-view__state-body">
          <ChampionState
            v-if="entity.kind === 'champions'"
            :facts="entity.current.facts"
            :id="entity.id"
            :name="entity.name"
            :version="entity.current.version"
            :media="entity.current.media"
            :game-patch="entity.current.game_patch"
          />
          <ItemState
            v-else-if="entity.kind === 'items'"
            :facts="entity.current.facts"
            :version="entity.current.version"
            :locale="entity.locale"
            :mode="entity.mode ?? ''"
            :game-modes="entity.game_modes ?? []"
          />
          <GenericState v-else :facts="entity.current.facts" />
        </div>

        <EntityHistory :tracks="entity.history" :entity-name="entity.name" />
      </article>
    </div>
  </div>
</template>

<style scoped>
.entity-view {
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.entity-view__inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 clamp(14px, 4vw, 40px) 56px;
}
.entity-view__state {
  display: flex;
  justify-content: center;
  padding: 96px 0;
}
.entity-view__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  max-width: 520px;
  margin-top: 40px;
  padding: 20px 22px;
}
.entity-view__error p {
  margin: 0;
}
.entity-view__error-title {
  font-family: var(--hx-font-display);
  font-size: 1.1rem;
  color: var(--hx-gold-1);
}
.entity-view__state-body {
  margin-top: 8px;
}
</style>
