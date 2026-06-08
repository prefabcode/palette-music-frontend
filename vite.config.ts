import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Make design tokens + mixins available in every <style lang="scss"> block
        // without an explicit @use in each component.
        additionalData: `@use "@/styles/tokens" as *;\n@use "@/styles/mixins" as *;\n`,
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Forward API calls to the backend dev server (self-signed cert -> secure:false).
      '/api': {
        target: 'https://localhost:7001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
