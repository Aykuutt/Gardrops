import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Gardrops — Akıllı Dolap & Kombin Asistanı',
        short_name: 'Gardrops',
        description: 'Dolabındaki kıyafetleri yükle, hava durumuna ve gideceğin yere göre günlük kombin önerisi al.',
        theme_color: '#1F5F96',
        background_color: '#F5F9FD',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
