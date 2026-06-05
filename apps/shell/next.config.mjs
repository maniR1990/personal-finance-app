//@ts-check
import { composePlugins, withNx } from "@nx/next";

/** @type {import('@nx/next/plugins/with-nx').WithNxOptions} */
const nextConfig = {
  output: "standalone",
  nx: {
    svgr: false,
  },
  async rewrites() {
    const target =
      process.env.API_INTERNAL_URL ??
      (process.env.NODE_ENV === "development"
        ? "http://127.0.0.1:3333"
        : undefined);
    if (!target) {
      return [];
    }
    return [
      {
        source: "/api/:path*",
        destination: `${target}/api/:path*`,
      },
    ];
  },
  transpilePackages: [
    "@personalfinance/kernel",
    "@personalfinance/core",
    "@personalfinance/platform",
  ],
};

export default composePlugins(withNx)(nextConfig);
