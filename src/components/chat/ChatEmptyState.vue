<script setup lang="ts">
import HexCrest from '@/components/hextech/HexCrest.vue'
import HexDivider from '@/components/hextech/HexDivider.vue'

defineProps<{ suggestions: readonly string[] }>()
const emit = defineEmits<{ pick: [question: string] }>()
</script>

<template>
  <section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome__crest">
      <HexCrest :size="76" />
    </div>
    <p class="hx-eyebrow">Oracolo del Codex</p>
    <h1 id="welcome-title" class="welcome__title hx-display">
      Cosa vuoi sapere<br />
      sulla <em>Landa</em>?
    </h1>
    <p class="welcome__lede">
      Le risposte arrivano dal Codex: dati ufficiali Data Dragon su campioni, oggetti, rune e
      incantesimi, più le note delle patch. Ogni risposta cita le sue fonti.
    </p>

    <HexDivider label="Prova a chiedere" class="welcome__divider" />

    <ul class="welcome__list">
      <li v-for="suggestion in suggestions" :key="suggestion">
        <button type="button" class="prompt" @click="emit('pick', suggestion)">
          <span class="prompt__gem" aria-hidden="true" />
          <span class="prompt__text">{{ suggestion }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: clamp(24px, 6vh, 72px) clamp(16px, 4vw, 24px) 24px;
  text-align: center;
}
.welcome__crest {
  margin-bottom: 18px;
  animation: welcome-rise 700ms var(--hx-ease) both;
}
.welcome__title {
  margin: 10px 0 14px;
  font-size: clamp(2rem, 5.2vw, 3.4rem);
  text-shadow: 0 4px 28px rgba(200, 170, 110, 0.22);
  animation: welcome-rise 700ms 80ms var(--hx-ease) both;
}
.welcome__title em {
  font-style: normal;
  background: linear-gradient(180deg, var(--hx-gold-1) 10%, var(--hx-gold-3) 90%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.welcome__lede {
  max-width: 52ch;
  margin: 0;
  color: var(--hx-text-muted);
  font-size: 1.02rem;
  line-height: 1.6;
  animation: welcome-rise 700ms 160ms var(--hx-ease) both;
}
.welcome__divider {
  max-width: 520px;
  margin: 36px 0 18px;
}
.welcome__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 10px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.prompt {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 100%;
  min-height: 56px;
  padding: 12px 16px;
  border: 1px solid var(--hx-gold-5);
  background: linear-gradient(180deg, rgba(30, 35, 40, 0.85), rgba(10, 20, 40, 0.85));
  color: var(--hx-text);
  font: inherit;
  font-size: 0.95rem;
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--hx-dur) var(--hx-ease),
    background var(--hx-dur) var(--hx-ease),
    transform var(--hx-dur) var(--hx-ease);
}
.prompt:hover {
  border-color: var(--hx-gold-3);
  background: linear-gradient(180deg, rgba(30, 35, 40, 0.95), rgba(67, 61, 43, 0.55));
  color: var(--hx-gold-1);
  transform: translateY(-1px);
}
.prompt__gem {
  flex: none;
  width: 8px;
  height: 8px;
  transform: rotate(45deg);
  border: 1px solid var(--hx-cyan-2);
  box-shadow: 0 0 6px rgba(10, 200, 185, 0.5);
}

@keyframes welcome-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
</style>
