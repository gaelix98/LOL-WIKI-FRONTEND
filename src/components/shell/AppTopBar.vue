<script setup lang="ts">
import { mdiHistory, mdiPlus } from '@mdi/js'
import { useDisplay } from 'vuetify'

import HexButton from '@/components/hextech/HexButton.vue'
import HexCrest from '@/components/hextech/HexCrest.vue'
import { NAV_ITEMS, useActiveSection } from './navigation'

const emit = defineEmits<{ newChat: []; toggleHistory: [] }>()

const { mdAndUp, lgAndUp } = useDisplay()
const activeSection = useActiveSection()
</script>

<template>
  <VAppBar flat :height="mdAndUp ? 72 : 56" class="topbar" color="transparent">
    <div class="topbar__inner">
      <VBtn
        v-if="!lgAndUp"
        :icon="mdiHistory"
        size="small"
        class="topbar__history"
        aria-label="Cronologia delle conversazioni"
        @click="emit('toggleHistory')"
      />
      <RouterLink :to="{ name: 'chat' }" class="brand" aria-label="Oracolo della Landa, home">
        <HexCrest :size="mdAndUp ? 40 : 32" />
        <span class="brand__text">
          <span class="brand__name">Oracolo</span>
          <span class="brand__sub">LoL Knowledge Wiki</span>
        </span>
      </RouterLink>

      <nav v-if="mdAndUp" class="tabs" aria-label="Sezioni">
        <RouterLink
          v-for="item in NAV_ITEMS"
          :key="item.name"
          :to="{ name: item.name }"
          class="tabs__link"
          :class="{ 'tabs__link--active': activeSection === item.name }"
          :aria-current="activeSection === item.name ? 'page' : undefined"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="topbar__end">
        <HexButton v-if="mdAndUp" variant="play" @click="emit('newChat')">Nuova chat</HexButton>
        <VBtn
          v-else
          :icon="mdiPlus"
          size="small"
          class="topbar__new"
          aria-label="Nuova chat"
          @click="emit('newChat')"
        />
      </div>
    </div>
  </VAppBar>
</template>

<style scoped>
.topbar {
  background: linear-gradient(
    180deg,
    rgba(1, 10, 19, 0.98) 0%,
    rgba(1, 10, 19, 0.88) 100%
  ) !important;
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--hx-gold-5);
}
.topbar::after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--hx-gold-4) 20%,
    var(--hx-gold-4) 80%,
    transparent 100%
  );
  pointer-events: none;
}
.topbar__inner {
  display: flex;
  align-items: center;
  gap: clamp(12px, 2vw, 28px);
  width: 100%;
  height: 100%;
  padding: 0 clamp(12px, 2vw, 24px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: inherit;
  text-decoration: none;
}
.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1;
}
.brand__name {
  font-family: var(--hx-font-display);
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--hx-gold-1);
}
.brand__sub {
  margin-top: 4px;
  font-family: var(--hx-font-label);
  font-weight: 600;
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--hx-gold-3);
}

.tabs {
  display: flex;
  align-self: stretch;
  gap: 4px;
  margin-left: 8px;
}
.tabs__link {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.92rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--hx-text-muted);
  text-decoration: none;
  transition: color var(--hx-dur) var(--hx-ease);
}
.tabs__link::after {
  content: '';
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--hx-gold-2), transparent);
  box-shadow: 0 0 10px rgba(200, 170, 110, 0.6);
  transform: scaleX(0);
  transition: transform var(--hx-dur) var(--hx-ease);
}
.tabs__link:hover {
  color: var(--hx-gold-1);
}
.tabs__link--active {
  color: var(--hx-gold-1);
  text-shadow: 0 0 12px rgba(240, 230, 210, 0.35);
}
.tabs__link--active::after {
  transform: scaleX(1);
}

.topbar__end {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}
.topbar__new,
.topbar__history {
  color: var(--hx-gold-2);
}
.topbar__history {
  margin-right: -8px;
}

@media (max-width: 959.98px) {
  .brand__name {
    font-size: 1rem;
  }
  .brand__sub {
    font-size: 0.6rem;
  }
}
</style>
