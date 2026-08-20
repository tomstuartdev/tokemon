import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pokemontcg.io",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/pokeballs",
        destination: "/machines",
        permanent: true,
      },
      {
        source: "/pokeballs/:slug",
        destination: "/machines/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
