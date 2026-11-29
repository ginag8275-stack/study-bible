/** @type {import('next').NextConfig} */

// PWA configuration — requires `next-pwa` in devDependencies.
// Install with: npm install -D next-pwa
// On machines without node_modules, this falls back gracefully.
let withPWA = (config) => config;
try {
  const pwa = require('next-pwa');
  withPWA =
    pwa.default ||
    pwa;
} catch {
  console.warn(
    '[PWA] next-pwa not installed — service worker must be registered manually via /sw.js'
  );
}

const nextConfig = {
  // Package the Node runtime so OVELU can deploy without Replit or Vercel.
  // Deployment still requires an approved Node/Passenger-capable host.
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' https://*.supabase.co",
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

// Wrap with next-pwa when available
const pwaConfig = {
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      // Cache Bible seed data for offline reading
      urlPattern: /\/lib\/bible\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'sssb-bible-data',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        },
      },
    },
    {
      // Cache static Next.js assets
      urlPattern: /\/_next\/static\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'sssb-next-static',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 90 * 24 * 60 * 60, // 90 days
        },
      },
    },
    {
      // Cache images
      urlPattern: /\/icons\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'sssb-images',
        expiration: {
          maxEntries: 30,
          maxAgeSeconds: 90 * 24 * 60 * 60, // 90 days
        },
      },
    },
    {
      // Network-first for pages / HTML
      urlPattern: ({ request }) => request.destination === 'document',
      handler: 'NetworkFirst',
      options: {
        cacheName: 'sssb-pages',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 days
        },
        networkTimeoutSeconds: 5,
      },
    },
  ],
};

module.exports = withPWA({ ...nextConfig, pwa: pwaConfig });
