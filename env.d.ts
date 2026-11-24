/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Absolute backend origin. Leave empty to use same-origin requests (dev proxy / reverse proxy). */
  readonly VITE_API_BASE_URL?: string
  /** Dev/preview proxy target for `/api`. */
  readonly VITE_API_PROXY_TARGET?: string
  /** Set to "false" to disable champion portraits from Riot Data Dragon. */
  readonly VITE_DDRAGON_ENABLED?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
