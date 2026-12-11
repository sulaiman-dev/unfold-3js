import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 5173/5174 are already in use on this machine — pin Unfold! to 5175.
const PORT = 5175

export default defineConfig({
  plugins: [react()],
  server: {
    port: PORT,
    strictPort: true,
  },
  preview: {
    port: PORT,
    strictPort: true,
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
})
