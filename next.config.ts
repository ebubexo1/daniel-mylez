import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Covers can come from Apple Music, Cloudinary or a pasted URL.
    unoptimized: true,
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
