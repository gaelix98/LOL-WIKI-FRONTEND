<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

/**
 * League-client style button.
 * - `primary`: standard gold-trimmed client button
 * - `magic`: hextech cyan action (secondary emphasis)
 * - `play`: the signature arrow-tipped PLAY button (one per screen)
 */
interface Props {
  variant?: 'primary' | 'magic' | 'play'
  size?: 'sm' | 'md' | 'lg'
  to?: RouteLocationRaw
  type?: 'button' | 'submit'
  disabled?: boolean
  loading?: boolean
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
})

const tag = computed(() => (props.to ? RouterLink : 'button'))

const bindings = computed(() =>
  props.to
    ? { to: props.to, 'aria-disabled': props.disabled || undefined }
    : { type: props.type, disabled: props.disabled || props.loading },
)

const classes = computed(() => [
  'hx-btn',
  `hx-btn--${props.variant}`,
  `hx-btn--${props.size}`,
  { 'hx-btn--block': props.block, 'hx-btn--loading': props.loading },
])
</script>

<template>
  <component :is="tag" v-bind="bindings" :class="classes" :aria-busy="loading || undefined">
    <span class="hx-btn__face">
      <span v-if="$slots.icon" class="hx-btn__icon" aria-hidden="true"><slot name="icon" /></span>
      <span class="hx-btn__label"><slot /></span>
    </span>
  </component>
</template>

<style scoped>
.hx-btn {
  --trim: var(--hx-trim);
  --face: var(--hx-slate);
  --ink: #cdbe91;
  --glow: transparent;

  position: relative;
  display: inline-flex;
  align-items: stretch;
  padding: 2px;
  border: 0;
  background: var(--trim);
  color: var(--ink);
  font-family: var(--hx-font-display);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  user-select: none;
  box-shadow: 0 0 14px var(--glow);
  transition:
    box-shadow var(--hx-dur) var(--hx-ease),
    color var(--hx-dur) var(--hx-ease),
    filter var(--hx-dur) var(--hx-ease);
  -webkit-tap-highlight-color: transparent;
}

.hx-btn__face {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  min-height: 100%;
  padding: 0 1.4em;
  background: var(--face);
  box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.9);
  transition: background var(--hx-dur) var(--hx-ease);
}

.hx-btn__icon {
  display: inline-flex;
  font-size: 1.15em;
}

.hx-btn--sm {
  height: 32px;
  font-size: 0.72rem;
}
.hx-btn--md {
  height: 40px;
  font-size: 0.82rem;
}
.hx-btn--lg {
  height: 48px;
  font-size: 0.95rem;
}
.hx-btn--block {
  display: flex;
  width: 100%;
}

.hx-btn:hover:not(:disabled, [aria-disabled='true']) {
  --trim: var(--hx-trim-hover);
  --ink: var(--hx-gold-1);
  --glow: rgba(200, 170, 110, 0.25);
}
.hx-btn:hover:not(:disabled, [aria-disabled='true']) .hx-btn__face {
  background: linear-gradient(180deg, var(--hx-slate) 0%, #433d2b 100%);
}
.hx-btn:active:not(:disabled) {
  --trim: linear-gradient(180deg, var(--hx-gold-5), var(--hx-gold-4));
  --ink: var(--hx-gold-4);
  --glow: transparent;
}
.hx-btn:focus-visible {
  outline: 1px solid var(--hx-cyan-2);
  outline-offset: 3px;
}
.hx-btn:disabled,
.hx-btn[aria-disabled='true'] {
  --trim: linear-gradient(180deg, #3c3c41, #3c3c41);
  --ink: #5c5b57;
  cursor: not-allowed;
}

/* ---------- Magic (hextech cyan) ---------- */
.hx-btn--magic {
  --trim: var(--hx-magic);
  --ink: var(--hx-cyan-1);
}
.hx-btn--magic:hover:not(:disabled, [aria-disabled='true']) {
  --trim: linear-gradient(180deg, var(--hx-cyan-1), var(--hx-cyan-2));
  --ink: var(--hx-cyan-1);
  --glow: rgba(10, 200, 185, 0.3);
}
.hx-btn--magic:hover:not(:disabled, [aria-disabled='true']) .hx-btn__face {
  background: linear-gradient(180deg, var(--hx-slate) 0%, var(--hx-cyan-5) 100%);
}

/* ---------- PLAY (signature) ---------- */
.hx-btn--play {
  --tip: 16px;
  --ink: var(--hx-gold-1);
  clip-path: polygon(
    0 0,
    calc(100% - var(--tip)) 0,
    100% 50%,
    calc(100% - var(--tip)) 100%,
    0 100%
  );
  padding: 2px calc(2px + 1px) 2px 2px;
  filter: drop-shadow(0 0 0 transparent);
  font-size: 0.95rem;
  letter-spacing: 0.12em;
  overflow: hidden;
}
.hx-btn--play .hx-btn__face {
  position: relative;
  padding: 0 calc(1.6em + var(--tip)) 0 1.4em;
  clip-path: polygon(
    0 0,
    calc(100% - var(--tip) + 1px) 0,
    100% 50%,
    calc(100% - var(--tip) + 1px) 100%,
    0 100%
  );
  background:
    linear-gradient(180deg, rgba(205, 250, 250, 0.12) 0%, transparent 45%),
    linear-gradient(180deg, #0b4a55 0%, var(--hx-cyan-5) 55%, #06202a 100%);
  box-shadow:
    inset 0 0 0 1px rgba(10, 200, 185, 0.55),
    inset 0 -10px 18px rgba(1, 10, 19, 0.6);
  overflow: hidden;
}
/* Light sweep across the face on hover — the one orchestrated motion in the UI. */
.hx-btn--play .hx-btn__face::after {
  content: '';
  position: absolute;
  inset: 0 auto 0 -60%;
  width: 45%;
  background: linear-gradient(100deg, transparent, rgba(240, 230, 210, 0.35), transparent);
  transform: skewX(-20deg);
  opacity: 0;
}
.hx-btn--play:hover:not(:disabled, [aria-disabled='true']) .hx-btn__face {
  background:
    linear-gradient(180deg, rgba(205, 250, 250, 0.2) 0%, transparent 45%),
    linear-gradient(180deg, #0e5e6a 0%, #0b4250 55%, #06202a 100%);
}
.hx-btn--play:hover:not(:disabled, [aria-disabled='true']) .hx-btn__face::after {
  animation: hx-sweep 700ms var(--hx-ease) forwards;
}
.hx-btn--play.hx-btn--md {
  height: 44px;
}

@keyframes hx-sweep {
  from {
    left: -60%;
    opacity: 1;
  }
  to {
    left: 120%;
    opacity: 1;
  }
}

.hx-btn--loading .hx-btn__label {
  opacity: 0.55;
}
</style>
