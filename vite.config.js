import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // відносні шляхи, щоб сайт працював і локально, і на GitHub Pages (/lr2/)
  base: './',
})
