import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image で AVIF / WebP を自動生成
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
