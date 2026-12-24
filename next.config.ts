import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // OpenStreetMap rejects tile requests that carry no referrer.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "geolocation=(self), camera=(self), microphone=(), payment=()",
  },
  // Browsers ignore this over plain HTTP, so it is safe in local use.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  // Only for the Docker image, which then carries just what the server uses.
  // "npm start" needs the normal output.
  output: process.env.STANDALONE ? "standalone" : undefined,
  poweredByHeader: false,
  devIndicators: false,
  typedRoutes: true,
  agentRules: false,
  // The build finds sharp's own library but not libvips, which it loads itself.
  outputFileTracingIncludes: { "/*": ["node_modules/@img/sharp-*/**/*"] },
  experimental: {
    agentUpgrade: false,
    // Anglers lose coverage: saving waits and retries instead of failing.
    useOffline: true,
    serverActions: { bodySizeLimit: "8mb" },
  },
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    {
      source: "/:folder(species|icons|art|models)/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
    },
    {
      // The names of these files change with their version.
      source: "/measure/:file((?!worker\\.js).+)",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      // OpenCV.js builds functions at runtime. Only its worker may do so; the
      // rest of the app keeps the strict policy set in proxy.ts.
      source: "/measure/worker.js",
      headers: [
        {
          key: "Content-Security-Policy",
          value:
            "default-src 'self'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'",
        },
      ],
    },
  ],
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
