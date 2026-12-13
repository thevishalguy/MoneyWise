import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The Money Coach calls AI providers from the browser. Most providers don't
// send CORS headers, so the dev server proxies them same-origin under /proxy/*.
const providerProxy = (target: string, prefix: string) => ({
  target,
  changeOrigin: true,
  secure: true,
  rewrite: (path: string) => path.replace(prefix, ''),
});

// MoneyWise dev server runs on port 8000 per spec.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8000,
    strictPort: true,
    host: true,
    proxy: {
      '/proxy/nvidia': providerProxy('https://integrate.api.nvidia.com', '/proxy/nvidia'),
      '/proxy/openai': providerProxy('https://api.openai.com', '/proxy/openai'),
      '/proxy/anthropic': providerProxy('https://api.anthropic.com', '/proxy/anthropic'),
      '/proxy/gemini': providerProxy('https://generativelanguage.googleapis.com', '/proxy/gemini'),
    },
  },
  preview: {
    port: 8000,
    strictPort: true,
  },
});
