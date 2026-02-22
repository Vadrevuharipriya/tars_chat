import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Skip static generation validation for auth pages without Clerk keys */
  typescript: {
    tsconfigPath: "./tsconfig.json",
  },
};

export default nextConfig;

