/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stops Next from picking up lockfiles in parent folders.
  outputFileTracingRoot: import.meta.dirname,
  serverExternalPackages: ["pino"],
  poweredByHeader: false,
};

export default nextConfig;
