<script setup lang="ts">
import { useId } from 'vue'

withDefaults(defineProps<{ size?: number }>(), { size: 36 })

const uid = useId()
const trimId = `${uid}-trim`
const coreId = `${uid}-core`
</script>

<template>
  <svg
    class="hx-crest"
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    role="img"
    aria-label="Oracolo della Landa"
  >
    <defs>
      <linearGradient :id="trimId" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F0E6D2" />
        <stop offset=".5" stop-color="#C8AA6E" />
        <stop offset="1" stop-color="#785A28" />
      </linearGradient>
      <radialGradient :id="coreId" cx=".5" cy=".45" r=".6">
        <stop offset="0" stop-color="#CDFAFA" />
        <stop offset=".45" stop-color="#0AC8B9" />
        <stop offset="1" stop-color="#005A82" />
      </radialGradient>
    </defs>
    <path
      d="M32 3 57 17.5v29L32 61 7 46.5v-29Z"
      fill="#010A13"
      :stroke="`url(#${trimId})`"
      stroke-width="2.5"
    />
    <path d="M32 10 51 21v22L32 54 13 43V21Z" fill="none" stroke="#463714" stroke-width="1" />
    <path d="M32 17 44 24v16L32 47 20 40V24Z" :fill="`url(#${coreId})`" class="hx-crest__core" />
    <path d="M32 24 38 27.5v9L32 40l-6-3.5v-9Z" fill="#010A13" />
    <path
      d="M32 3v7M32 54v7M7 17.5l6 3.5M51 43l6 3.5M57 17.5 51 21M13 43l-6 3.5"
      stroke="#785A28"
      stroke-width="1.2"
    />
  </svg>
</template>

<style scoped>
.hx-crest {
  display: block;
  flex: none;
  filter: drop-shadow(0 0 6px rgba(10, 200, 185, 0.25));
}
</style>
