# Oracolo della Landa — LoL Knowledge Wiki (frontend)

Interfaccia web (Vue 3, Vuetify 4, Pinia, TypeScript) per il backend **LoL Knowledge Wiki**, mantenuto in un
repository separato. Offre una chat con un agente che cita le sue fonti, un Codex navigabile con ricerca e
schede di campioni, oggetti, rune e incantesimi con cronologia delle modifiche. Lo stile riprende il client di
League of Legends: superfici blu notte, rifiniture in oro, accenti hextech ciano, tipografia Cinzel + Barlow.

## Funzioni

- **Chat (`/chat`).** Conversazioni salvate dal backend con cronologia, ricerca e rinomina. Le risposte sono
  Markdown sanificato con citazioni numerate che aprono la pagina e la sezione esatta della fonte.
- **Codex (`/wiki`).** Indice delle pagine con note delle patch, albero per modalità di gioco, ricerca per
  titolo e per testo, lettore con stato di canonicità della lore e link interni.
- **Campioni (`/campioni`).** Elenco con filtri per ruolo.
- **Schede (`/campioni/:id`, `/oggetti/:id`, `/rune/:id`, `/incantesimi/:id`).** Dati attuali, abilità con valori per livello, skin con
  illustrazioni, ricette, modalità in cui l'entità è disponibile e storico per fonte (Data Dragon, note delle
  patch, valori di gioco, lore). League Classic si apre con `?modalita=classic`.

## Avvio

Serve Node `^22.18` o `>=24.12` e il backend in esecuzione (porta 8000 per default).

```bash
npm install
cp .env.example .env     # solo se .env non è già presente
npm run dev              # http://localhost:5173
```

Il browser chiama `/api` sul frontend e Vite inoltra le richieste al backend (`VITE_API_PROXY_TARGET`), quindi
in sviluppo non serve CORS. Riavvia Vite dopo ogni modifica al file `.env`.

| Script | Cosa fa |
|---|---|
| `npm run dev` | Server di sviluppo |
| `npm run build` | Type-check (`vue-tsc`) e build di produzione |
| `npm run preview` | Anteprima della build, con lo stesso proxy `/api` |
| `npm run test:unit` | Vitest: normalizzatori, sanitizzazione Markdown, store della chat, utilità |
| `npm run lint` | ESLint con correzioni automatiche |
| `npm run format` | Prettier |

## Configurazione

| Variabile | Default | Uso |
|---|---|---|
| `VITE_API_BASE_URL` | _(vuoto: stessa origine)_ | Origine del backend in produzione se non dietro un reverse proxy |
| `VITE_API_PROXY_TARGET` | `http://localhost:8000` | Destinazione del proxy `/api` in sviluppo e anteprima |
| `VITE_DDRAGON_ENABLED` | `true` | Ritratti e illustrazioni dal CDN pubblico Data Dragon (altrimenti monogrammi) |

In produzione configura un reverse proxy per `/api`, oppure imposta `VITE_API_BASE_URL` prima di
`npm run build` (in quel caso il backend deve consentire CORS per l'origine del frontend). Le variabili `VITE_*`
sono pubbliche: non inserirvi segreti.

## Contratto con il backend

Gli endpoint usati sono descritti nello schema OpenAPI del backend (`/openapi.json`).

| Endpoint | Uso | Modulo |
|---|---|---|
| `/api/conversations` (elenco, creazione, lettura, messaggi, rinomina, eliminazione) | Chat e cronologia | `src/api/conversations.ts` |
| `GET /api/wiki`, `GET /api/wiki/{pagina}` | Indice del Codex e lettore (HTML sanificato con DOMPurify) | `src/api/wiki.ts` |
| `GET /api/search?q=` | Ricerca nel Codex con debounce e annullamento | `src/api/wiki.ts` |
| `GET /api/champions`, `GET /api/modes` | Elenco campioni e albero per modalità | `src/api/wiki.ts`, `src/api/entities.ts` |
| `GET /api/entities/{tipo}/{id}` | Scheda di un'entità e tracce di storico | `src/api/entities.ts` |

Gli errori HTTP e di validazione diventano messaggi leggibili (`src/api/client.ts`); `src/api/normalize.ts`
converte le risposte in modelli stabili per l'interfaccia. I link `[[Pagina]]` e i link relativi delle pagine
diventano navigazione interna verso il Codex.

## Struttura

```
src/
  api/          client fetch (timeout, annullamento, errori tipizzati), endpoint, normalizzatori, tipi
  stores/       Pinia: chat, conversations, wiki, champions, modes
  composables/  useResource, useEntity, useWikiSearch, useWikiLinks, useDataDragon
  components/
    hextech/    design kit: HexButton, HexFrame, HexDivider, HexLoader, HexCrest
    shell/      AppTopBar, AppBottomNav (mobile), CodexRail (da 1280 px)
    chat/       ChatThread, ChatMessageItem, ChatComposer, ChatEmptyState
    history/    cronologia delle conversazioni
    wiki/       WikiIndex, WikiReader
    champions/  ChampionRoster, ChampionTile
    entity/     schede e storico: ChampionState, ItemState, EntityHistory, SpellTooltip…
  views/        ChatView, WikiView, ChampionsView, EntityView, NotFoundView
  utils/        Markdown sicuro, percorsi delle entità, formattazione, contesto delle pagine
  styles/       token CSS, tipografia, stile prosa
```

`vite.config.ts` configura anche Vitest; `tsconfig.json` copre app e test, `tsconfig.node.json` i file di
configurazione.

## Design system

- **Colori:** `--hx-void #010A13`, `--hx-abyss #0A1428`, oro `#C8AA6E → #785A28`, testo pergamena `#F0E6D2`,
  hextech `#0AC8B9`, definiti in `src/styles/main.css` e nel tema Vuetify `hextech`.
- **Tipografia:** Cinzel (titoli), Barlow (testo), Barlow Semi Condensed (etichette). Font self-hosted con
  `@fontsource`.
- **Responsive:** barra di navigazione inferiore e composer compatto sotto 960 px; rail del Codex fissa da
  1280 px; `100dvh` e safe-area per i dispositivi mobili. Il contenuto centrale scorre indipendentemente dalle
  sidebar.
- **Accessibilità:** skip link, focus visibile, `role="log"` e `aria-live` sulla chat, `prefers-reduced-motion`
  rispettato.

## Note legali

Progetto indipendente, non affiliato né approvato da Riot Games. League of Legends e le relative immagini sono
marchi e proprietà di Riot Games, Inc.; le illustrazioni sono caricate dal CDN pubblico Data Dragon.
