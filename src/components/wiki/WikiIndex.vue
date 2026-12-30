<script setup lang="ts">
import { computed, reactive } from 'vue'
import { mdiChevronDown, mdiMagnify } from '@mdi/js'

import HexLoader from '@/components/hextech/HexLoader.vue'
import { useWikiSearch } from '@/composables/useWikiSearch'
import { useModesStore } from '@/stores/modes'
import { useWikiStore } from '@/stores/wiki'
import { pageContext } from '@/utils/pageContext'

const props = defineProps<{ activeSlug?: string }>()

const wiki = useWikiStore()
const modes = useModesStore()
void wiki.load()
void modes.load()

const { query, hits, searching, error: searchError } = useWikiSearch()

/** Large sections (863 items…) start closed and only render when opened. */
const expanded = reactive(
  new Set<string>(['patches', 'summoners-rift', 'summoners-rift:champions']),
)

/** Catalog pages are browsed through the game-mode tree; the flat list keeps the rest. */
const CATALOG_GROUPS = new Set(['champions', 'items', 'runes', 'summoner-spells'])
const pageGroups = computed(() => wiki.groups.filter((group) => !CATALOG_GROUPS.has(group.key)))
const modeCount = (mode: { groups: Array<{ items: unknown[] }> }) =>
  mode.groups.reduce((total, group) => total + group.items.length, 0)

const trimmedQuery = computed(() => (query.value ?? '').trim().toLocaleLowerCase('it'))
const isSearching = computed(() => trimmedQuery.value.length > 0)

const TITLE_MATCH_LIMIT = 12

const titleMatches = computed(() =>
  isSearching.value
    ? wiki.pages
        .filter(
          (page) =>
            page.kind !== 'index' &&
            page.title.toLocaleLowerCase('it').includes(trimmedQuery.value),
        )
        .slice(0, TITLE_MATCH_LIMIT)
    : [],
)

const textHits = computed(() => {
  const shown = new Set(titleMatches.value.map((page) => page.slug))
  return hits.value.filter((hit) => !shown.has(hit.slug))
})

const noResults = computed(
  () =>
    isSearching.value &&
    !searching.value &&
    titleMatches.value.length === 0 &&
    textHits.value.length === 0,
)

function toggle(group: string) {
  if (expanded.has(group)) expanded.delete(group)
  else expanded.add(group)
}

const linkTo = (slug: string) => wiki.routeFor(slug)
const isActive = (slug: string) => props.activeSlug === slug
</script>

<template>
  <section class="codex" aria-label="Indice del Codex">
    <div class="codex__search">
      <VTextField
        v-model="query"
        :prepend-inner-icon="mdiMagnify"
        placeholder="Cerca nel Codex"
        aria-label="Cerca nel Codex"
        hide-details
        clearable
        density="compact"
        maxlength="500"
        autocomplete="off"
      />
    </div>

    <div class="codex__body">
      <!-- Search results -->
      <template v-if="isSearching">
        <div v-if="titleMatches.length" class="group">
          <p class="group__head group__head--static">
            Titoli <span class="group__count">({{ titleMatches.length }})</span>
          </p>
          <RouterLink
            v-for="page in titleMatches"
            :key="page.slug"
            :to="linkTo(page.slug)"
            class="row"
            :class="{ 'row--active': isActive(page.slug) }"
          >
            <span class="row__gem" aria-hidden="true" />
            <span class="row__title">
              {{ page.title }}
              <span v-if="pageContext(page.slug)" class="row__section">
                · {{ pageContext(page.slug) }}
              </span>
            </span>
          </RouterLink>
        </div>

        <div v-if="textHits.length || searching" class="group">
          <p class="group__head group__head--static">
            Nel testo <span v-if="!searching" class="group__count">({{ textHits.length }})</span>
            <HexLoader v-else label="Ricerca in corso" class="group__loader" />
          </p>
          <RouterLink
            v-for="hit in textHits"
            :key="hit.slug"
            :to="linkTo(hit.slug)"
            class="row row--hit"
          >
            <span class="row__gem row__gem--magic" aria-hidden="true" />
            <span class="row__stack">
              <span class="row__title">
                {{ hit.title }}
                <span v-if="hit.section" class="row__section">· {{ hit.section }}</span>
              </span>
              <span v-if="hit.snippet" class="row__snippet">{{ hit.snippet }}</span>
              <span v-if="hit.version" class="row__version">v{{ hit.version }}</span>
            </span>
          </RouterLink>
        </div>

        <p v-if="searchError" class="codex__note codex__note--error">{{ searchError }}</p>
        <p v-else-if="noResults" class="codex__note">
          Nessuna pagina per “{{ query?.trim() }}”. Prova con il nome di un campione o di una
          regione.
        </p>
      </template>

      <!-- Full index -->
      <template v-else>
        <div v-if="wiki.status === 'loading' && modes.sections.length === 0" class="codex__state">
          <HexLoader label="Caricamento dell'indice" />
        </div>
        <div v-else-if="wiki.status === 'error'" class="codex__state">
          <p class="codex__note codex__note--error">{{ wiki.error }}</p>
          <VBtn size="small" color="primary" variant="outlined" @click="wiki.load(true)">
            Riprova
          </VBtn>
        </div>
        <p v-else-if="wiki.status === 'ready' && wiki.pages.length === 0" class="codex__note">
          Il Codex è vuoto. Importa i dati con <code>lolwiki sync-catalog</code>.
        </p>

        <div v-for="group in pageGroups" :key="group.key" class="group">
          <button
            type="button"
            class="group__head"
            :aria-expanded="expanded.has(group.key)"
            @click="toggle(group.key)"
          >
            <VIcon
              :icon="mdiChevronDown"
              size="16"
              class="group__chevron"
              :class="{ 'group__chevron--closed': !expanded.has(group.key) }"
            />
            {{ group.label }}
            <span class="group__count">({{ group.items.length }})</span>
          </button>
          <div v-if="expanded.has(group.key)">
            <RouterLink
              v-for="page in group.items"
              :key="page.slug"
              :to="linkTo(page.slug)"
              class="row"
              :class="{ 'row--active': isActive(page.slug) }"
              :aria-current="isActive(page.slug) ? 'page' : undefined"
            >
              <span class="row__gem" aria-hidden="true" />
              <span class="row__title">{{ page.title }}</span>
            </RouterLink>
          </div>
        </div>

        <!-- Catalog tree: game mode → champions / items / runes / summoner spells -->
        <p v-if="modes.status === 'error'" class="codex__note codex__note--error">
          {{ modes.error }}
        </p>
        <div v-for="mode in modes.sections" :key="mode.id" class="group group--mode">
          <button
            type="button"
            class="group__head"
            :aria-expanded="expanded.has(mode.id)"
            @click="toggle(mode.id)"
          >
            <VIcon
              :icon="mdiChevronDown"
              size="16"
              class="group__chevron"
              :class="{ 'group__chevron--closed': !expanded.has(mode.id) }"
            />
            {{ mode.label }}
            <span class="group__count">({{ modeCount(mode) }})</span>
          </button>
          <div v-if="expanded.has(mode.id)" class="subgroups">
            <div v-for="sub in mode.groups" :key="sub.key">
              <button
                type="button"
                class="group__head group__head--sub"
                :aria-expanded="expanded.has(sub.key)"
                :disabled="!sub.items.length"
                @click="toggle(sub.key)"
              >
                <VIcon
                  :icon="mdiChevronDown"
                  size="14"
                  class="group__chevron"
                  :class="{ 'group__chevron--closed': !expanded.has(sub.key) }"
                />
                {{ sub.label }}
                <span class="group__count">({{ sub.items.length }})</span>
              </button>
              <div v-if="expanded.has(sub.key)">
                <RouterLink
                  v-for="item in sub.items"
                  :key="item.path"
                  :to="linkTo(item.path)"
                  class="row row--nested"
                  :class="{ 'row--active': isActive(item.path) }"
                  :aria-current="isActive(item.path) ? 'page' : undefined"
                  :title="`ID ${item.id}`"
                >
                  <span class="row__gem" aria-hidden="true" />
                  <span class="row__title">{{ item.name }}</span>
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.codex {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
.codex__search {
  padding: 14px 14px 10px;
}
.codex__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 16px;
}
.codex__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 16px;
}
.codex__note {
  margin: 0;
  padding: 12px 16px;
  font-size: 0.88rem;
  color: var(--hx-text-muted);
}
.codex__note--error {
  color: #f08c9b;
}

.group + .group {
  margin-top: 6px;
}
.group__head {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  margin: 0;
  padding: 8px 14px;
  border: 0;
  background: none;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.74rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--hx-gold-2);
  text-align: left;
  cursor: pointer;
}
.group__head--static {
  cursor: default;
  padding-left: 16px;
}
.group__head:hover:not(.group__head--static) {
  color: var(--hx-gold-1);
}
.group__count {
  color: var(--hx-text-dim);
  font-weight: 600;
}
.group__loader {
  margin-left: 6px;
  transform: scale(0.7);
}
.group__chevron {
  transition: transform var(--hx-dur) var(--hx-ease);
}
.group__chevron--closed {
  transform: rotate(-90deg);
}
.group--mode .group__head:not(.group__head--sub) {
  border-top: 1px solid rgba(70, 55, 20, 0.45);
}
.group__head--sub {
  padding: 6px 14px 6px 26px;
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  color: var(--hx-text-muted);
}
.group__head--sub:disabled {
  cursor: default;
  opacity: 0.55;
}
.row--nested {
  padding-left: 36px;
}

.row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 6px 16px 6px 22px;
  color: var(--hx-text);
  text-decoration: none;
  font-size: 0.92rem;
  transition: background var(--hx-dur) var(--hx-ease);
}
.row:hover {
  background: linear-gradient(90deg, rgba(200, 170, 110, 0.1), transparent);
}
.row--active {
  background: linear-gradient(90deg, rgba(200, 170, 110, 0.16), transparent);
  color: var(--hx-gold-1);
}
.row--active::before {
  content: '';
  position: absolute;
  inset: 4px auto 4px 0;
  width: 2px;
  background: var(--hx-gold-2);
  box-shadow: 0 0 8px var(--hx-gold-2);
}
.row--hit {
  align-items: flex-start;
}
.row__gem {
  flex: none;
  width: 6px;
  height: 6px;
  transform: rotate(45deg);
  border: 1px solid var(--hx-gold-3);
}
.row--hit .row__gem {
  margin-top: 7px;
}
.row__gem--magic {
  border-color: var(--hx-cyan-2);
}
.row--active .row__gem {
  background: var(--hx-gold-2);
}
.row__stack {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.row__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row__section {
  color: var(--hx-text-muted);
  font-size: 0.82rem;
}
.row__version {
  align-self: flex-start;
  padding: 0 5px;
  border: 1px solid var(--hx-gold-5);
  font-family: var(--hx-font-label);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  color: var(--hx-text-muted);
}
.row__snippet {
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--hx-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
