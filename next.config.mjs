/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb'
    },
    typedRoutes: true
  },
  reactStrictMode: true
};

export default nextConfig;

