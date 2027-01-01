import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '');
  const target = env.API_PROXY_TARGET || 'http://localhost:4171';
  const server = {
    port: 4172,
    strictPort: true,
    proxy: { '/api': target, '/uploads': target },
  };

  return { plugins: [react()], server, preview: server };
});
