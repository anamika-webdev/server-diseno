/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

serverExternalPackages: ['bcryptjs', 'nodemailer'],
  experimental: {
     optimizePackageImports: ['@clerk/nextjs', 'lucide-react'],
  },

  images: {
 unoptimized: true,
    remotePatterns: [
      // For your uploaded images
      {
        protocol: 'https',
        hostname: 'zureediseno.com',
        port: '',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'www.zureediseno.com',
        port: '',
        pathname: '/uploads/**',
      },
      // Other patterns from your file
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        port: '',
        pathname: '/**',
      },
    ],
  },

  webpack: (config, { isServer }) => {
    // This combines your webpack configurations
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
    };
    return config;
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: true,
  },

  // Other settings from your file
  async rewrites() {
    return [];
  },
  async headers() {
    return [
      {
        source: '/auth/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

module.exports = nextConfig;
