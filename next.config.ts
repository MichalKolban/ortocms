import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { hostname: "jmgyzmbazgxkgfjgqwew.supabase.co" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
