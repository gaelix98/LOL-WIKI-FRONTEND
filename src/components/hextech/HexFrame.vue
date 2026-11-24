<script setup lang="ts">
/**
 * Bevelled panel with gold hairline and bright corner brackets,
 * echoing the League client's modals and tooltips.
 */
interface Props {
  as?: string
  tone?: 'gold' | 'magic' | 'danger'
  /** Raised (brighter surface) vs. inset (darker) panel. */
  elevation?: 'raised' | 'inset'
}

withDefaults(defineProps<Props>(), { as: 'div', tone: 'gold', elevation: 'raised' })
</script>

<template>
  <component :is="as" class="hx-frame" :class="[`hx-frame--${tone}`, `hx-frame--${elevation}`]">
    <slot />
  </component>
</template>

<style scoped>
.hx-frame {
  --edge: var(--hx-gold-5);
  --corner: var(--hx-gold-2);
  --c: 10px;

  position: relative;
  border: 1px solid var(--edge);
  background-color: rgba(10, 20, 40, 0.82);
  background-image:
    linear-gradient(var(--corner), var(--corner)), linear-gradient(var(--corner), var(--corner)),
    linear-gradient(var(--corner), var(--corner)), linear-gradient(var(--corner), var(--corner)),
    linear-gradient(var(--corner), var(--corner)), linear-gradient(var(--corner), var(--corner)),
    linear-gradient(var(--corner), var(--corner)), linear-gradient(var(--corner), var(--corner));
  background-repeat: no-repeat;
  background-size:
    var(--c) 1px,
    1px var(--c),
    var(--c) 1px,
    1px var(--c),
    var(--c) 1px,
    1px var(--c),
    var(--c) 1px,
    1px var(--c);
  background-position:
    top left,
    top left,
    top right,
    top right,
    bottom left,
    bottom left,
    bottom right,
    bottom right;
  box-shadow:
    inset 0 0 0 1px rgba(1, 10, 19, 0.9),
    0 10px 30px rgba(0, 0, 0, 0.45);
}

.hx-frame--inset {
  background-color: rgba(1, 10, 19, 0.88);
}

.hx-frame--magic {
  --edge: rgba(10, 200, 185, 0.28);
  --corner: var(--hx-cyan-2);
}

.hx-frame--danger {
  --edge: rgba(232, 64, 87, 0.35);
  --corner: var(--hx-crimson);
}
</style>
