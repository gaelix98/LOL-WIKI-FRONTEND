# Oracolo della Landa — LoL Knowledge Wiki UI

Interfaccia conversazionale (Vue 3 + Vuetify 4) per il backend **LoL Knowledge Wiki**, mantenuto in un
repository separato. Lo [schema OpenAPI](http://127.0.0.1:8000/openapi.json) è disponibile quando il
backend è in esecuzione. Lo stile riprende il client di League of Legends: superfici
"void navy", rifiniture in oro, accenti hextech ciano, tipografia Cinzel + Barlow.

## Avvio

```bash
npm install            # npm ≥ 11 consigliato (npm 10.9 ha un bug di risoluzione peer)
cp .env.example .env   # solo se .env non è già presente
npm run dev            # http://localhost:5173, /api → VITE_API_PROXY_TARGET (default :8000)
```

In `.env`, imposta `VITE_API_PROXY_TARGET` all'URL del backend (default
`http://localhost:8000`). Lascia `VITE_API_BASE_URL` vuoto in sviluppo: il browser
chiama `/api` sul frontend e Vite inoltra le richieste al backend, senza richiedere
CORS. Riavvia Vite dopo ogni modifica al file. `.env` è ignorato da Git;
`.env.example` contiene i valori di riferimento.

| Script               | Cosa fa                                  |
| -------------------- | ---------------------------------------- |
| `npm run build`      | type-check (`vue-tsc`) + build di produzione |
| `npm run test:unit`  | Vitest (normalizzatori, sanitizzazione, store chat) |
| `npm run lint`       | ESLint con correzioni automatiche        |
| `npm run format`     | Prettier                                 |

### Configurazione (`.env`)

| Variabile               | Default                 | Uso |
| ----------------------- | ----------------------- | --- |
| `VITE_API_BASE_URL`     | _(vuoto = same-origin)_ | Origin del backend in produzione se non dietro reverse proxy |
| `VITE_API_PROXY_TARGET` | `http://localhost:8000` | Target del proxy `/api` in dev/preview |
| `VITE_DDRAGON_ENABLED`  | `true`                  | Ritratti campioni dal CDN pubblico Riot Data Dragon (fallback a monogrammi) |

In produzione configura un reverse proxy per `/api`, oppure imposta
`VITE_API_BASE_URL` prima di `npm run build` (in questo caso il backend deve
consentire CORS per l'origine del frontend). Le variabili `VITE_*` sono pubbliche:
non inserirvi segreti.

Lo scaffold usa `vite.config.ts` anche per Vitest, `tsconfig.json` per app e test
e `tsconfig.node.json` per i file di configurazione. Non richiede configurazioni
separate per Vitest, un secondo linter o il plugin Vue DevTools.

## Contratto con il backend

| Endpoint (operationId)                     | Uso nella UI | Modulo |
| ------------------------------------------ | ------------ | ------ |
| `POST /api/chat` (`chat_api_chat_post`)    | Domande all'Oracolo (`Question`, 1–2000 caratteri) | `src/api/wiki.ts#askQuestion` |
| `GET /api/wiki` (`wiki_api_wiki_get`)      | Indice del Codex (rail destra / vista mobile) | `listWikiPages` |
| `GET /api/wiki/{page}` → `text/html`       | Lettore pagine (HTML sanificato con DOMPurify) | `readWikiPage` |
| `GET /api/search?q=` (1–500)               | Ricerca full-text nel Codex (debounce + abort) | `searchWiki` |
| `GET /api/champions`                       | Collezione campioni | `listChampions` |

Gli errori `422 HTTPValidationError` vengono tradotti in messaggi leggibili (`src/api/client.ts`).

> **Nota:** nello spec le risposte 200 sono `schema: {}` (non tipizzate). `src/api/normalize.ts`
> accetta le forme più comuni (array, liste incapsulate tipo `{ results: [...] }`, dizionari per id,
> gruppi per categoria, stringhe) e le mappa su modelli stabili. Per `/api/chat` cerca il testo in
> `answer | response | text | content | message…` e le fonti in `sources | citations | references…`.
> Quando il backend pubblicherà gli schemi di risposta, conviene stringere questi adapter.

Le risposte del modello sono Markdown sanificato; i link `[[Pagina]]` / `[[slug|Etichetta]]` e i
link relativi nelle pagine HTML diventano navigazione interna verso il Codex.

## Struttura

```
src/
  api/          client fetch (timeout, abort, errori tipizzati), endpoint, normalizzatori, tipi
  stores/       Pinia: chat (persistita in localStorage, undo), wiki, champions
  composables/  useResource, useWikiSearch, useChampionPortrait, useWikiLinks
  components/
    hextech/    design kit: HexButton (primary | magic | play), HexFrame, HexDivider, HexLoader, HexCrest
    shell/      AppTopBar, AppBottomNav (mobile), CodexRail (≥1280px)
    chat/       ChatThread, ChatMessageItem, ChatComposer, ChatEmptyState
    wiki/       WikiIndex, WikiReader
    champions/  ChampionRoster, ChampionTile
  views/        ChatView, WikiView, ChampionsView, NotFoundView (route-level, lazy dove possibile)
  styles/       token CSS, tipografia, skin dei campi Vuetify, stile prosa
```

## Design system

- **Colori:** `--hx-void #010A13`, `--hx-abyss #0A1428`, oro `#C8AA6E → #785A28`, testo pergamena
  `#F0E6D2`, hextech `#0AC8B9`. Definiti in `src/styles/main.css` e nel tema Vuetify `hextech`.
- **Tipografia:** Cinzel (titoli, in sostituzione di Beaufort), Barlow (testo), Barlow Semi
  Condensed (etichette maiuscole). Font self-hosted via `@fontsource`.
- **Elemento firma:** il pulsante "PLAY" a punta (`HexButton variant="play"`) per avviare una nuova
  chat, con un'unica animazione di riflesso all'hover.
- **Responsive:** barra di navigazione inferiore e composer compatto sotto 960 px; rail del Codex
  fissa da 1280 px; `100dvh` e safe-area per i dispositivi mobili. Il contenuto centrale
  scorre internamente, indipendentemente dalle sidebar e dalla navigazione; il Codex
  laterale mantiene il proprio scroll.
- **Accessibilità:** skip link, focus visibile, `role="log"` + `aria-live` sulla chat,
  `prefers-reduced-motion` rispettato.
