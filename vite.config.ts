import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const HOME_ATELIER_SHIM = path.resolve(__dirname, 'src/components/HomeAtelierShim.tsx');

export default defineConfig(() => {
  return {
    plugins: [
      // Keep Three.js out of the homepage's initial download. HomePage.tsx imports
      // the scene directly; this resolver swaps that single import for the
      // viewport-aware lazy wrapper. See src/components/HomeAtelierShim.tsx.
      {
        name: 'homepage-lazy-atelier',
        enforce: 'pre' as const,
        resolveId(source: string, importer?: string) {
          if (source !== './WoodJoineryAtelier3D' || !importer) return null;
          const normalizedImporter = importer.replace(/\\/g, '/').split('?')[0];
          return normalizedImporter.endsWith('/src/components/HomePage.tsx')
            ? HOME_ATELIER_SHIM
            : null;
        },
      },
      react(),
      tailwindcss(),
      // The catalogue references generated assets with stable /src/assets URLs.
      // Preserve that public path until the asset catalogue is migrated to imports.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;

          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      {
        name: 'production-crawl-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;

          const distDir = path.resolve(__dirname, 'dist');
          const origin = (process.env.VITE_SITE_URL || 'https://shreejis-wood.vercel.app').replace(
            /\/$/,
            ''
          );
          fs.writeFileSync(
            path.resolve(distDir, 'robots.txt'),
            `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`
          );
          fs.writeFileSync(
            path.resolve(distDir, 'sitemap.xml'),
            `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n`
          );
        },
      },
    ],
    build: {
      target: 'es2022',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'three';
            if (id.includes('node_modules/lenis')) return 'motion';
            if (id.includes('node_modules/lucide-react')) return 'icons';
            if (id.includes('node_modules/react')) return 'react';
            return undefined;
          },
        },
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
