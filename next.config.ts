import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        formats: ["image/avif", "image/webp"],
        remotePatterns: [
            {
                protocol: "https",
                hostname: "res.cloudinary.com",
                pathname: "/**",
            },
            {
                protocol: "https",
                hostname: "images.unsplash.com",
                pathname: "/**",
            },
        ],
        unoptimized: false,
    },
    // Ensure Prisma is not bundled into the edge runtime
    serverExternalPackages: ["@prisma/client", "prisma"],
};

export default nextConfig;
