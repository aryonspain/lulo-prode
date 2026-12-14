import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  // Cargar variables de entorno según el modo (lulo, tatetimundial, etc.)
  const env = loadEnv(mode, process.cwd(), '');
  const tenant = env.VITE_APP_TENANT || 'lulo';

  // Configuración dinámica según el tenant
  const isTateti = tenant === 'tatetimundial';
  const appName = isTateti ? 'TaTeTI Mundial' : 'Lulo Prode';
  const appDescription = isTateti ? 'La app oficial de TaTeTI Mundial' : 'La app oficial del Lulo Mundial';
  const themeColor = isTateti ? '#fffbeb' : '#4a6658';
  const bgColor = isTateti ? '#ffffff' : '#efebdc';
  const logoUrl = isTateti ? 'logotateti.png' : 'lulo-logo.jpg';

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', logoUrl],
        manifest: {
          name: appName,
          short_name: appName,
          description: appDescription,
          theme_color: themeColor,
          background_color: bgColor,
          display: 'standalone',
          orientation: 'portrait',
          icons: [
            {
              src: logoUrl,
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: logoUrl,
              sizes: '512x512',
              type: 'image/png'
            }
          ]
        },
        devOptions: {
          enabled: true
        }
      })
    ],
  };
});
