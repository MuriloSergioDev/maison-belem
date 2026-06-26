import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'roumdccoylpyhbliktge.supabase.co',
      },
    ],
  },
};

export default nextConfig;
