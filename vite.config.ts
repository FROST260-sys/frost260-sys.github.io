import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_APP_TARGET ? './' : '/',
  server: { port: 5174, strictPort: true },
  build: { target: 'es2022' }
})
