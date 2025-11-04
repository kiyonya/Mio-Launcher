import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: resolve('mio-app/main/')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: resolve('mio-app/preload')
      }
    }
  },
  renderer: {
    root: resolve('mio-app/renderer'),
    build: {
      rollupOptions: {
        input: {
          index: resolve('mio-app/renderer/index.html'),
          main: resolve('mio-app/renderer/src/main.ts')
        }
      },
      outDir: resolve('dist/renderer')
    },
    resolve: {
      alias: {
        '@renderer': resolve('mio-app/renderer/src')
      }
    },
    plugins: [vue()]
  }
})
