<script setup lang="ts">
import HexButton from '@/components/hextech/HexButton.vue'
import HexCrest from '@/components/hextech/HexCrest.vue'
</script>

<template>
  <section class="lost">
    <HexCrest :size="64" />
    <p class="hx-eyebrow">Errore 404</p>
    <h1 class="lost__title hx-display">Sentiero non trovato</h1>
    <p class="hx-muted">
      Questo indirizzo non porta da nessuna parte. Torna dall'Oracolo per ripartire.
    </p>
    <HexButton :to="{ name: 'chat' }">Torna all'Oracolo</HexButton>
  </section>
</template>

<style scoped>
.lost {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  text-align: center;
}
.lost p {
  margin: 0;
}
.lost__title {
  font-size: clamp(1.8rem, 5vw, 2.6rem);
  margin: 0 0 4px;
}
.lost :deep(.hx-btn) {
  margin-top: 16px;
}
</style>
