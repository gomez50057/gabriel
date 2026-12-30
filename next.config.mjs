/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{
      source: "/portafolio",
      has: [{ type: "query", key: "proyecto", value: "(?<slug>[a-z0-9-]+)" }],
      destination: "/portafolio/:slug",
      permanent: true,
    }];
  },
};

export default nextConfig;
