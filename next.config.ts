import type { NextConfig } from 'next';

/**
 * Everything is pre-rendered at build time.
 * - DATA_SOURCE (file | supabase) is mirrored to NEXT_PUBLIC_DATA_SOURCE so client
 *   services (study-notes form, poll) pick the same backend as the server.
 * - STATIC_EXPORT=1 produces a plain static `out/` folder (needs at least one story,
 *   because static export cannot emit an empty dynamic route).
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The stylesheet is small; inlining it removes a render-blocking request (better LCP on mobile).
  experimental: { inlineCss: true },
  env: {
    NEXT_PUBLIC_DATA_SOURCE: process.env.DATA_SOURCE ?? 'file',
  },
  ...(process.env.STATIC_EXPORT === '1' ? { output: 'export' as const, images: { unoptimized: true } } : {}),
};

export default nextConfig;
