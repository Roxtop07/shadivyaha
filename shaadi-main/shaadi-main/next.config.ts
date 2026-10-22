import path from "node:path";
import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
// HTTPS-only rules apply only when the site is really served over https.
// Over plain http (local `npm start`, a phone on the LAN) they would break
// every script and stylesheet, and HSTS would stick in the browser.
const httpsSite = (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");

// Google Analytics is the only third party, and it loads only after consent.
const GA = "https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com";

const csp = [
  "default-src 'self'",
  // Next.js inlines its bootstrap scripts; dev mode also needs eval for fast refresh.
  `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval'"} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${GA}`,
  "font-src 'self' data:",
  "media-src 'self'",
  `connect-src 'self' ${GA}${isProd ? "" : " ws: wss:"}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(httpsSite ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(httpsSite ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  // This app lives in a subfolder of a repo that has its own package-lock.json
  // (neon.ts at the root). Pin the workspace root here so Next.js doesn't
  // package the server for the repo root, which made Netlify serve 404s.
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
  devIndicators: false,
  // `npm run dev` opened from a phone on the same Wi-Fi (http://192.168.x.x:3000).
  // Dev-server only; has no effect on production.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*", "*.local"],
  reactStrictMode: false,
  poweredByHeader: false,
  // Never ship source maps to browsers.
  productionBrowserSourceMaps: false,
  // Browser calls to the backend go through src/app/api/v1/[...path]/route.ts,
  // which attaches the httpOnly session token. No rewrite to the backend here.
  async redirects() {
    // Showflow was renamed to the wedding Timeline.
    return [
      { source: "/dashboard/showflow", destination: "/dashboard/timeline", permanent: false },
      // The vehicle master is the Travel Master tab of the travel desk.
      { source: "/dashboard/vehicles", destination: "/dashboard/travel?tab=master", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Signed-in pages and API answers must never be cached by a shared proxy.
      { source: "/dashboard/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
