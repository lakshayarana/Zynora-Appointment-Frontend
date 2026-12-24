import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // host: true → reachable at localhost, 127.0.0.1 and your LAN IP (not only IPv6 ::1)
  server: { host: true, port: 5173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:5000' } },
});
