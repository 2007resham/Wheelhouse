import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, 'client');
const distDir = path.resolve(__dirname, 'dist');

/**
 * Copies static images under client/assets into dist/assets so runtime image_url
 * strings from SQLite (e.g. /assets/bikes/...) resolve in production builds.
 */
function copyStaticAssetsPlugin() {
  return {
    name: 'copy-wheelhouse-assets',
    closeBundle() {
      const srcAssets = path.join(clientDir, 'assets');
      const destAssets = path.join(distDir, 'assets');
      if (fs.existsSync(srcAssets)) {
        fs.cpSync(srcAssets, destAssets, { recursive: true });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  const apiTarget = `http://localhost:${env.PORT || process.env.PORT || 3000}`;

  return {
    root: clientDir,
    plugins: [react(), copyStaticAssetsPlugin()],
    build: {
      outDir: distDir,
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: path.resolve(clientDir, 'index.html'),
          browse: path.resolve(clientDir, 'pages/browse.html'),
          bikeDetail: path.resolve(clientDir, 'pages/bike-detail.html'),
          booking: path.resolve(clientDir, 'pages/booking.html'),
          dashboard: path.resolve(clientDir, 'pages/dashboard.html'),
          login: path.resolve(clientDir, 'pages/login.html'),
          signup: path.resolve(clientDir, 'pages/signup.html'),
          admin: path.resolve(clientDir, 'pages/admin.html'),
        },
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
