<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: 'Caricamento' })
</script>

<template>
  <span class="hx-loader" role="status" :aria-label="label">
    <span class="hx-loader__gem" />
    <span class="hx-loader__gem" />
    <span class="hx-loader__gem" />
    <span class="hx-visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped>
.hx-loader {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 14px;
}
.hx-loader__gem {
  width: 7px;
  height: 7px;
  transform: rotate(45deg);
  background: var(--hx-cyan-2);
  box-shadow: 0 0 8px var(--hx-cyan-2);
  animation: hx-pulse 1.2s var(--hx-ease) infinite;
}
.hx-loader__gem:nth-child(2) {
  animation-delay: 0.16s;
}
.hx-loader__gem:nth-child(3) {
  animation-delay: 0.32s;
}

@keyframes hx-pulse {
  0%,
  100% {
    opacity: 0.25;
    transform: rotate(45deg) scale(0.75);
  }
  40% {
    opacity: 1;
    transform: rotate(45deg) scale(1);
  }
}
</style>
