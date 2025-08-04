// DATION_APP/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://api-llmops.banya.ai',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        secure: false, // 개발 환경에서 HTTPS 인증서 검증을 무시합니다. 프로덕션에서는 주의 필요.
      },
    },
  },
});