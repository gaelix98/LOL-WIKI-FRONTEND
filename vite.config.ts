import { existsSync, realpathSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { loadEnv, searchForWorkspaceRoot } from 'vite'
import { configDefaults, defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8000'
  const projectRoot = fileURLToPath(new URL('.', import.meta.url))
  const nodeModulesPath = fileURLToPath(new URL('./node_modules', import.meta.url))
  const fsAllow = [searchForWorkspaceRoot(projectRoot)]

  if (existsSync(nodeModulesPath)) {
    const realNodeModulesPath = realpathSync(nodeModulesPath)
    if (!fsAllow.includes(realNodeModulesPath)) {
      fsAllow.push(realNodeModulesPath)
    }
  }

  return {
    plugins: [vue({ template: { transformAssetUrls } }), vuetify({ autoImport: true })],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      fs: {
        allow: fsAllow,
      },
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
      },
    },
    preview: {
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
      },
    },
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      server: { deps: { inline: ['vuetify'] } },
    },
  }
})
