import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@mui/icons-material/')) return 'mui-icons';
          if (id.includes('/node_modules/@mui/')) return 'mui';
          if (id.includes('/node_modules/@emotion/') || id.includes('/node_modules/react')) return 'framework';
        }
      }
    }
  }
});
