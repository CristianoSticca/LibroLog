import type { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "books.google.com" },
      { protocol: "https", hostname: "*.googleapis.com" },
      { protocol: "https", hostname: "covers.openlibrary.org" },
      { protocol: "https", hostname: "www.lafeltrinelli.it" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
};

export default withPWA({
  dest: "public",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === "development",
  // I file dell'OCR (~13 MB) si scaricano solo quando servono, non in precache.
  publicExcludes: ["!noprecache/**/*", "!tesseract/**/*"],
})(nextConfig);
