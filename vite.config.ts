import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const isSingle = mode === 'singlefile'
  return {
    base: './',
    plugins: isSingle ? [vue(), viteSingleFile()] : [vue()],
    // 编辑器/工具写入时会短暂创建 .xxx.tmpdir 临时目录，默认 watcher 会 EBUSY 崩溃
    server: {
      watch: {
        ignored: ['**/.*.tmpdir/**', '**/*.tmpdir/**', '**/.*.tmp']
      }
    },
    build: {
      outDir: isSingle ? 'dist-single' : 'dist',
      emptyOutDir: true
    }
  }
})
