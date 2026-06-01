import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['react-leaflet'],
  eslint: { ignoreDuringBuilds: false },
};

export default nextConfig;
