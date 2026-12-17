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
  // QA walk (Dec 17) reached /dashboard/fleet and /dashboard/calendar and
  // got 404s. Those pages never existed; send them to the real ones.
  async redirects() {
    return [
      { source: '/dashboard/fleet', destination: '/dashboard/trucks', permanent: false },
      { source: '/dashboard/fleet/:path*', destination: '/dashboard/trucks/:path*', permanent: false },
      { source: '/dashboard/calendar', destination: '/dashboard/deadlines', permanent: false },
    ]
  },
}

module.exports = nextConfig