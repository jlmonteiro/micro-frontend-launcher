import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/finances/assets': {
        target: 'http://localhost:4000',
        rewrite: (path) => path.replace(/^\/finances/, ''),
      },
      '/api/userinfo': {
        target: 'http://localhost:3000',
        bypass: () => {
          return '/mock-userinfo.json'
        },
      },
    },
  },
})
