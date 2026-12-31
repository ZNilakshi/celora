import type { NextConfig } from "next";

// nik-lak-wedding.example.com shows that invitation. See INVITE_DOMAIN in src/lib/address.ts.
const inviteDomain = process.env.NEXT_PUBLIC_INVITE_DOMAIN || (process.env.NODE_ENV === "development" ? "localhost" : "");
if (inviteDomain && !/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(inviteDomain)) throw new Error("NEXT_PUBLIC_INVITE_DOMAIN must be only the domain, for example example.com");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!inviteDomain) return [];
    const host = `(?!www\\.)(?<address>[a-z0-9-]+)\\.${inviteDomain.replaceAll(".", "\\.")}`;
    return { beforeFiles: [{ source: "/", has: [{ type: "host", value: host }], destination: "/invite/:address" }], afterFiles: [], fallback: [] };
  },
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
