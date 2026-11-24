<script setup lang="ts">
import ChampionRoster from '@/components/champions/ChampionRoster.vue'
</script>

<template>
  <div class="champions-view">
    <header class="champions-view__head">
      <p class="hx-eyebrow">Collezione</p>
      <h1 class="champions-view__title hx-display">Campioni</h1>
      <p class="hx-muted">
        Scegli un campione per chiedere all'Oracolo abilità, statistiche e cambiamenti recenti.
      </p>
    </header>
    <ChampionRoster />
  </div>
</template>

<style scoped>
.champions-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(16px, 4vw, 40px) clamp(14px, 4vw, 40px) 0;
}
.champions-view__head {
  flex: none;
  margin-bottom: 24px;
}
.champions-view > .roster {
  flex: 1;
  min-height: 0;
}
.champions-view__head p {
  margin: 0;
}
.champions-view__title {
  margin: 6px 0 8px;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
}
</style>
