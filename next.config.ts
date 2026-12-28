import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
   images: {
      // Tank images rarely change: cache optimized images for 31 days to save the host's image quota
      minimumCacheTTL: 2678400,
      remotePatterns: [new URL('http://api.worldoftanks.eu/**'), new URL('https://eu-wotp.wgcdn.co/**')],
   },
   // Build a minimal server for the Docker image
   output: 'standalone',
   cacheComponents: true,
}

export default nextConfig
