import { defineConfig, loadEnv, type PluginOption } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import viteCompression from 'vite-plugin-compression';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import * as path from 'node:path';
import pkg from './package.json';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
        define: {
            'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version),
        },
        base: '/',
        plugins: [
            react(),
            tailwindcss(),
            VitePWA({
                registerType: 'autoUpdate',
                injectRegister: null,
                filename: 'sw.js',
                includeAssets: ['favicon.ico', 'robots.txt', 'pwa-192x192.png', 'pwa-512x512.png'],
                manifest: {
                    name: 'HOSBOOKING',
                    short_name: 'HOSBOOKING',
                    description: 'HOS Booking',
                    theme_color: '#ffffff',
                    background_color: '#ffffff',
                    display: 'standalone',
                    scope: '/',
                    start_url: '/',
                    icons: [
                        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
                        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
                        {
                            src: '/pwa-512x512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'any maskable',
                        },
                    ],
                },
                workbox: {
                    clientsClaim: true,
                    skipWaiting: true,
                    cleanupOutdatedCaches: true,
                    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
                    navigateFallback: undefined,
                    runtimeCaching: [
                        {
                            urlPattern: ({ request }) => request.mode === 'navigate',
                            handler: 'NetworkOnly',
                        },
                        {
                            urlPattern: /^\/assets\/.*\.(js|css|woff2?)$/,
                            handler: 'StaleWhileRevalidate',
                            options: {
                                cacheName: 'static-images',
                                expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
                            },
                        },
                        {
                            urlPattern: /^https:\/\/api\.hosbooking\.com\/.*$/,
                            handler: 'NetworkFirst',
                            options: {
                                cacheName: 'api-cache',
                                networkTimeoutSeconds: 10,
                                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
                            },
                        },
                    ],
                },
            }),
            viteCompression(),
            ...(env.SENTRY_AUTH_TOKEN
                ? [
                      sentryVitePlugin({
                          org: 'snowoffice-gmbh-9s',
                          project: 'hosbooking-pwa',
                          authToken: env.SENTRY_AUTH_TOKEN,
                          release: { name: pkg.version },
                          sourcemaps: { assets: './dist/**' },
                          url: 'https://de.sentry.io',
                          telemetry: false,
                      }),
                  ]
                : []),
        ] as PluginOption[],
        resolve: {
            alias: { '@': path.resolve(__dirname, './src') },
        },
        build: {
            sourcemap: true,
            chunkSizeWarningLimit: 900,
            rollupOptions: {
                output: {
                    entryFileNames: 'images/[name]-[hash].js',
                    chunkFileNames: 'images/[name]-[hash].js',
                    assetFileNames: 'images/[name]-[hash].[ext]',
                    manualChunks: {
                        react: ['react', 'react-dom'],
                        vendor: ['lucide-react', 'react-router-dom', 'react-i18next'],
                    },
                },
            },
        },
    };
});
