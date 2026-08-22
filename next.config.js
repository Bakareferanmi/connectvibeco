/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Event/trip cover images are arbitrary URLs pasted into the admin
    // form (see components/admin/ListingFormModal.tsx), so we can't
    // whitelist a fixed set of hosts. Wildcard https lets next/image
    // still optimize (resize, serve WebP/AVIF, lazy-load) any of them.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

module.exports = nextConfig;
