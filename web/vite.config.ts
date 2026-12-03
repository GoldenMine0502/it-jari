import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' 로 두면 GitHub Pages 하위 경로나 Vercel 어디에 올려도 경로가 깨지지 않아요.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // Recharts 때문에 번들이 커요. 오프라인 시연용 한 덩어리라 경고 기준만 올려 둬요.
  build: { chunkSizeWarningLimit: 900 },
});
