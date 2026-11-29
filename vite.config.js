import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const { VITE_BASE_PATH } = loadEnv(mode, process.cwd())
  return {
    base: VITE_BASE_PATH || '/',
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'supabase', test: /node_modules[/]@supabase[/]/ },
              { name: 'graficos', test: /node_modules[/]recharts[/]/ },
            ],
          },
        },
      },
    },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['apple-touch-icon.png'],
        manifest: {
          name: 'Gastos da Casa',
          short_name: 'Gastos',
          lang: 'pt-BR',
          display: 'standalone',
          start_url: './',
          scope: './',
          theme_color: '#f8f8f0',
          background_color: '#f8f8f0',
          icons: [
            { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          ],
        },
      }),
    ],
  }
})
