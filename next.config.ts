import type { NextConfig } from "next";

const security = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const config: NextConfig = {
  poweredByHeader: false,
  // a page seen in the last 30 seconds opens again at once; saving anything clears this memory
  experimental: { staleTimes: { dynamic: 30 } },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      {
        // pages get their policy from src/proxy.ts; these files run the OCR worker
        source: "/vendor/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'" },
          { key: "Cache-Control", value: "public, max-age=604800" },
        ],
      },
    ];
  },
};
export default config;
