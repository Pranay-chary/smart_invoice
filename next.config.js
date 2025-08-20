/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Add case sensitive paths plugin
    config.resolve = config.resolve || {}
    config.resolve.symlinks = false

    return config
  },
  // Add strict mode to help catch potential issues
  reactStrictMode: true,
  // Disable case-sensitive routing
  future: {
    strictPostcssConfiguration: true,
  },
  // Experimental features
  experimental: {
    caseSensitiveRoutes: false,
  }
}

module.exports = nextConfig
