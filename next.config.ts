import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_DONATION_QR: existsSync("public/vib-qr.webp") ? "/vib-qr.webp" : "/vib-qr.png",
  },
  async redirects() {
    return [{
      source: "/thien-phap/8monvatdung",
      destination: "/tp/tp03",
      permanent: false,
    }, {
      source: "/thien-phap/:path*",
      destination: "/tp/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return [{ source: "/tong-hop/:path*", headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
    ] }, { source: "/sw.js", headers: [
      { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
      { key: "Content-Type", value: "application/javascript; charset=utf-8" },
      { key: "Service-Worker-Allowed", value: "/" },
    ] }];
  },
};

export default nextConfig;
