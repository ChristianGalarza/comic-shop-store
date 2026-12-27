import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        // Fondo de la portada (Hero)
        protocol: "https",
        hostname: "images.comicbookroundup.com",
      },
    ],
  },
};

export default nextConfig;
