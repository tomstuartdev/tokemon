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
      {
        source: "/trends",
        destination: "/prices",
        permanent: false,
      },
      {
        source: "/prices/movers",
        destination: "/prices",
        permanent: false,
      },
      {
        source: "/prices/indices",
        destination: "/prices",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
