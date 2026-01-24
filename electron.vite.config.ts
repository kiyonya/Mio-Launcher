import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import vue from '@vitejs/plugin-vue'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin(), viteStaticCopy({
      targets: [
        {
          src: './mio-core/src/addon/windetect/bin/*',
          dest: './bin'
        },
        {
          src:'./mio-core/src/game/workers/*',
          dest:'./workers'
        }
      ]
    })],
    build: {
      rollupOptions: {
        input: resolve('mio-app/main/'),
      }
    },
    resolve: {
      alias: {
        '@core': resolve('./mio-core/src')
      }
    },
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
        '@renderer': resolve('mio-app/renderer/src'),
        '@core': resolve('./mio-core/src')
      }
    },
    plugins: [vue()]
  }
})
