import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents / partialPrefetching are intentionally left off: every page
  // in this app is per-user and reads the Supabase auth cookie, so classic
  // dynamic rendering is simpler and avoids Suspense-only cookie reads.
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
