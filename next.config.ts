import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Old search links (/?q=melk) go to search, with the query carried along.
      {
        source: "/",
        has: [{ type: "query", key: "q" }],
        destination: "/search",
        permanent: false,
      },
      // The app opens on Ontdek, its home page.
      { source: "/", destination: "/discover", permanent: false },
    ];
  },
};

export default nextConfig;
