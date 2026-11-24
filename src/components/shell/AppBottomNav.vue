<script setup lang="ts">
import { NAV_ITEMS, useActiveSection } from './navigation'

const active = useActiveSection()
</script>

<template>
  <VBottomNavigation
    :model-value="active"
    grow
    height="64"
    class="bottom-nav"
    bg-color="transparent"
    aria-label="Sezioni"
  >
    <VBtn
      v-for="item in NAV_ITEMS"
      :key="item.name"
      :value="item.name"
      :to="{ name: item.name }"
      class="bottom-nav__item"
    >
      <VIcon :icon="item.icon" />
      <span class="bottom-nav__label">{{ item.label }}</span>
    </VBtn>
  </VBottomNavigation>
</template>

<style scoped>
.bottom-nav {
  background: linear-gradient(180deg, rgba(10, 20, 40, 0.94), rgba(1, 10, 19, 0.98)) !important;
  backdrop-filter: blur(8px);
  border-top: 1px solid var(--hx-gold-5) !important;
  padding-bottom: var(--hx-safe-bottom);
  box-sizing: content-box;
}
.bottom-nav__item {
  color: var(--hx-text-muted) !important;
}
.bottom-nav__label {
  font-family: var(--hx-font-label);
  font-weight: 700;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.bottom-nav__item.v-btn--active {
  color: var(--hx-gold-1) !important;
}
.bottom-nav__item.v-btn--active::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 25%;
  right: 25%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--hx-gold-2), transparent);
  box-shadow: 0 0 10px rgba(200, 170, 110, 0.6);
}
.bottom-nav__item :deep(.v-btn__overlay) {
  opacity: 0 !important;
}
</style>
