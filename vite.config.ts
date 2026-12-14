import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import vueDevTools from 'vite-plugin-vue-devtools';

export default defineConfig(({ mode }) => ({
  base: mode === 'github-pages' ? '/vue-project/' : '/',
  clearScreen: false,
  plugins: [vue(), tailwindcss(), process.env.VUE_DEVTOOLS === 'true' && vueDevTools()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}));
