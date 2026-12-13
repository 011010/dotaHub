/** @type {import('next').NextConfig} */
const path = require('path')

const nextConfig = {
  output: 'standalone',
  experimental: {
    typedRoutes: true,
    // Next 14 still reads this from `experimental` (moved to top level in Next 15)
    outputFileTracingRoot: path.join(__dirname, '../../'),
  },
}

module.exports = nextConfig
