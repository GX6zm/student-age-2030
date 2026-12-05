import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const isSingle = mode === 'singlefile'
  return {
    base: './',
    plugins: isSingle ? [vue(), viteSingleFile()] : [vue()],
    build: {
      outDir: isSingle ? 'dist-single' : 'dist',
      emptyOutDir: true
    }
  }
})
