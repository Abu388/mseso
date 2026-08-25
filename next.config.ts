import type { NextConfig } from "next";

// Static-export builds (nginx-served deployments) cannot use rewrites;
// set BUILD_STATIC_EXPORT=true to produce an `out/` directory instead.
const isStaticExport = process.env.BUILD_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  ...(isStaticExport ? { output: "export" as const } : {}),
  images: {
    unoptimized: true,
  },
  ...(!isStaticExport
    ? {
        async rewrites() {
          const backendUrl =
            process.env.API_BACKEND_URL || "https://mseso.arclabs.et";
          return [
            {
              source: "/api/v1/:path*",
              destination: `${backendUrl}/api/v1/:path*`,
            },
          ];
        },
      }
    : {}),
};

export default nextConfig;
