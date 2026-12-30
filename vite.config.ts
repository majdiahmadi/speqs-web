import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: { main: 'index.html', archive: 'konvokesyen/index.html' },
    },
  },
  plugins: [react(), tailwindcss()],
});
