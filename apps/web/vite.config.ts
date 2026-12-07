import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(rootDir, '../..')

export default defineConfig({
  plugins: [react()],
  envDir: repoRoot,
  envPrefix: 'VITE_',
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
      '@matsu/shared': path.resolve(repoRoot, 'packages/shared/src/index.ts'),
    },
  },
})