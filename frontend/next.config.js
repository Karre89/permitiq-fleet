// Production must never ship without Supabase config. VERCEL_ENV is set by
// Vercel at build time ("production" | "preview" | "development").
if (
  process.env.VERCEL_ENV === 'production' &&
  (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
) {
  throw new Error('Production build is missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.')
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
    ],
  },
  // The retired service worker must always be re-fetched so browsers still
  // running the old cache-first worker pick up the replacement quickly.
  async headers() {
    return [
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }] },
    ]
  },
  // QA walk (Dec 17) reached /dashboard/fleet and /dashboard/calendar and
  // got 404s. Those pages never existed; send them to the real ones.
  async redirects() {
    return [
      { source: '/dashboard/fleet', destination: '/dashboard/trucks', permanent: false },
      { source: '/dashboard/fleet/:path*', destination: '/dashboard/trucks/:path*', permanent: false },
      { source: '/dashboard/calendar', destination: '/dashboard/deadlines', permanent: false },
      // Live 404s from the QA walk. Neither slug was ever in this repo or
      // linked from the site; send them to the closest real pages.
      { source: '/blog/irp-registration-complete-guide', destination: '/blog/irp-registration-apportioned-plates', permanent: false },
      { source: '/blog/new-authority-first-90-days', destination: '/new-authority', permanent: false },
    ]
  },
}

module.exports = nextConfig