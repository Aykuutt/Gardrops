import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { stylistApi } from './server/vitePlugin.ts';

export default defineConfig(({ mode }) => {
  // web/.env içindeki ANTHROPIC_ ile başlayan değişkenler yalnızca sunucu
  // tarafına (Node) yüklenir; VITE_ öneki olmadığı için tarayıcıya gitmez.
  for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), 'ANTHROPIC_'))) {
    process.env[key] ??= value;
  }

  return {
    plugins: [
      react(),
      stylistApi(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg'],
        workbox: {
          // Stilist isteklerini service worker önbelleğe almasın.
          navigateFallbackDenylist: [/^\/api\//],
        },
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
  };
});
