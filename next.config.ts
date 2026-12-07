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
      // Ontdek, the home page, is at /; /discover leads there too.
      { source: "/discover", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
