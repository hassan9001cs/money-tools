/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export only — this site must run on GitHub Pages with no server.
  // Do NOT add API routes, server actions, ISR, or middleware that needs a server.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // basePath: project site on GitHub Pages (hassan9001cs.github.io/money-tools).
  // Remove both lines when the custom domain is attached (root-served site).
  basePath: '/money-tools',
  assetPrefix: '/money-tools/',
};
module.exports = nextConfig;
