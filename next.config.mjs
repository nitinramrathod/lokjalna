/** @type {import('next').NextConfig} */
const envPatterns = process.env.NEXT_PUBLIC_IMAGE_PATTERNS
  ? process.env.NEXT_PUBLIC_IMAGE_PATTERNS.split(",").map((domain) => ({
      protocol: "https",
      hostname: domain.trim(),
    }))
  : [];

const nextConfig = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      ...envPatterns,
      {
        protocol: "https",
        hostname: "**",
      },
    ],
    unoptimized: true,
  },
};

export default nextConfig;
