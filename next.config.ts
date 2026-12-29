import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Keep Turbopack rooted on this app (ignore stray lockfiles higher up the tree).
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    // Local Windows SSL interception breaks Next's optimizer fetches to S3.
    // Browser loads S3 directly in dev; production deploys keep optimization.
    // Set NEXT_IMAGE_UNOPTIMIZED=1 for local `next start` if images 500.
    unoptimized:
      process.env.NEXT_IMAGE_UNOPTIMIZED === "1" ||
      process.env.NODE_ENV === "development",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.vrindavanrasa.com",
      },
      {
        protocol: "https",
        hostname: "api.vrindavantattva.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
      {
        protocol: "https",
        hostname: "vrindavan-rasa.s3.ap-south-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "vrindavan-rasa.s3.amazonaws.com",
      },
    ],
  },
  async redirects() {
    return [
      // One address per page: send the bare domain to www.
      {
        source: "/:path*",
        has: [{ type: "host", value: "vrindavantattva.com" }],
        destination: "https://www.vrindavantattva.com/:path*",
        permanent: true,
      },
      // Policy pages that moved to new addresses.
      { source: "/shipping-delivery-policy", destination: "/shipping-policy", permanent: true },
      { source: "/refund-return-policy", destination: "/refund-replacement-policy", permanent: true },
      { source: "/return-refund-policy", destination: "/refund-replacement-policy", permanent: true },
      { source: "/term-and-conditions", destination: "/terms-and-conditions", permanent: true },
      { source: "/login", destination: "/", permanent: false },
      { source: "/signup", destination: "/", permanent: false },
      { source: "/account", destination: "/profile", permanent: false },
      { source: "/account/profile", destination: "/profile", permanent: false },
      { source: "/account/orders", destination: "/orders", permanent: false },
      {
        source: "/account/orders/:id",
        destination: "/orders/:id",
        permanent: false,
      },
      {
        source: "/account/addresses",
        destination: "/addresses",
        permanent: false,
      },
      { source: "/search", destination: "/products", permanent: false },
    ];
  },
  async headers() {
    return [
      // The file name is versioned, so browsers can keep it.
      {
        source: "/videos/:file*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/vrindavan-rasa-share.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      // Preserve previous share-image URLs while serving the optimized asset.
      { source: "/og-image.png", destination: "/images/og-image.jpg" },
      {
        source: "/vrindavan-rasa-share.png",
        destination: "/images/og-image.jpg",
      },
    ];
  },
};

export default nextConfig;
