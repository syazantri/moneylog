import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Going back to a screen seen in the last 30 seconds is instant. Saving
    // anything, and the refresh every minute, clears this early.
    staleTimes: { dynamic: 30 },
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
