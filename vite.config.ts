import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const isSingle = mode === 'singlefile'
  return {
    base: './',
    plugins: isSingle ? [vue(), viteSingleFile()] : [vue()],
    // 编辑器/工具写入时会短暂创建 .xxx.tmpdir 或 xxx~RFxxxx.TMP 临时文件，默认 watcher 会 EBUSY 崩溃
    server: {
      watch: {
        ignored: [
          '**/.*.tmpdir/**',
          '**/*.tmpdir/**',
          '**/.*.tmp',
          '**/*~RF*.TMP',
          '**/*.TMP',
          '**/*.tmp',
          '**/*.zip'
        ]
      }
    },
    build: {
      outDir: isSingle ? 'dist-single' : 'dist',
      emptyOutDir: true
    }
  }
})
