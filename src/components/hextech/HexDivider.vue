<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: undefined })
</script>

<template>
  <div class="hx-divider" role="separator" :aria-label="label">
    <span class="hx-divider__line" />
    <span class="hx-divider__gem" aria-hidden="true" />
    <span v-if="label" class="hx-divider__label hx-eyebrow">{{ label }}</span>
    <span v-if="label" class="hx-divider__gem" aria-hidden="true" />
    <span class="hx-divider__line hx-divider__line--end" />
  </div>
</template>

<style scoped>
.hx-divider {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}
.hx-divider__line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--hx-gold-4));
}
.hx-divider__line--end {
  background: linear-gradient(90deg, var(--hx-gold-4), transparent);
}
.hx-divider__gem {
  width: 7px;
  height: 7px;
  transform: rotate(45deg);
  border: 1px solid var(--hx-gold-2);
  background: var(--hx-void);
  flex: none;
}
.hx-divider__label {
  white-space: nowrap;
}
</style>
