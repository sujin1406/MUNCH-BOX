import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const frontend = path.join(root, 'frontend');

const pageRoutes = new Set([
  '/',
  '/index.html',
  '/stock.html',
  '/cart.html',
  '/history.html',
  '/item.html',
  '/admin-login.html',
  '/admin.html'
]);

export default defineConfig({
  root: frontend,

  plugins: [{
    name: 'munchbox-page-routes',

    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(
          request.url || '/',
          'http://localhost'
        ).pathname;

        if (pageRoutes.has(pathname)) {
          request.url = '/index.html';
        }

        next();
      });
    },
  }],

  server: {
    host: '0.0.0.0',

    // Allow Cloudflare Quick Tunnel domains
    allowedHosts: [
      '.trycloudflare.com'
    ],

    // Preserve existing backend API connection
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4173',
        changeOrigin: false
      }
    },
  },

  build: {
    outDir: path.join(frontend, 'dist'),
    emptyOutDir: true,

    rollupOptions: {
      input: path.resolve(frontend, 'index.html')
    },
  },
});
