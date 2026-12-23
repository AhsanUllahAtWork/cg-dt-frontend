import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const isApiMockingEnabled = process.env.API_MOCKING === "true";
const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Same-origin API calls keep the auth cookies on this domain, where `proxy.ts` can read them.
  // These rewrites outrank the dynamic mock route; while mocking they are omitted so it can answer.
  async rewrites() {
    if (isApiMockingEnabled) return [];
    return [{ source: "/api/v1/:path*", destination: `${apiProxyTarget}/api/v1/:path*` }];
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

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
