import type { NextConfig } from "next";

const apiProxyTarget = process.env.API_PROXY_TARGET
  || process.env.NEXT_PUBLIC_API_URL
  || (process.env.NODE_ENV === "development" ? "http://localhost:5000" : undefined);

if (!apiProxyTarget) {
  throw new Error("Set API_PROXY_TARGET or NEXT_PUBLIC_API_URL to the server URL.");
}

const nextConfig: NextConfig = {
  async rewrites() {
    return [{
      source: "/api/:path*",
      destination: `${apiProxyTarget.replace(/\/+$/, "")}/api/:path*`,
    }];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
