/** @type {import('next').NextConfig} */

const nextConfig = {
  output: 'export',
  reactStrictMode: true,
  images: {
    unoptimized: true
  },
  turbopack: {},
  agentRules: false,
  experimental: {
    agentUpgrade: false
  }
}

module.exports = nextConfig
