import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// `vite build`              -> the demo site (index.html + assets) in dist/, used for deploys (Vercel)
// `vite build --mode lib`   -> the distributable web-component bundle (UMD/ES) in dist/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@components': resolve(__dirname, 'src/components'),
      '@styles': resolve(__dirname, 'src/styles')
    }
  },
  build:
    mode === 'lib'
      ? {
          lib: {
            entry: 'src/main.jsx',
            name: 'ReactWebComponents',
            fileName: (format) => `json-formatter-dt.${format}.js`
          },
          rollupOptions: {
            external: [],
            output: {
              globals: {}
            }
          }
        }
      : {}
}))
