import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  // يتغيّر مع كل build — يستخدمه ServiceWorkerRegistrar لتجديد كاش الواجهة عند كل نشر
  env: {
    NEXT_PUBLIC_BUILD_ID: String(Date.now()),
  },
  turbopack: {
    root: rootDirectory,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
