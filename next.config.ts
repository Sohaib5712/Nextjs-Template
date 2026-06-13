import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Add your image domains here:
      // { hostname: "example.com" },
    ],
  },
};

export default nextConfig;
