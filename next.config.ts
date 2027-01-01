import type { NextConfig } from "next";

const backendUrl = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@montaku/core", "@montaku/ui", "@montaku/timeline"],
  // The browser calls /api/* on this site; Next forwards it (with cookies) to the backend.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

/**
 * With a key, the build sends its source maps to PostHog, so that errors there name our files and
 * functions (MON-76), and then deletes them. PostHog being down must not stop a deploy.
 */
export default async function nextConfig(phase: string, context: { defaultConfig: NextConfig }) {
  const { POSTHOG_API_KEY: personalApiKey, POSTHOG_PROJECT_ID: projectId } = process.env;
  if (!personalApiKey || !projectId) return config;
  const { withPostHogConfig } = await import("@posthog/nextjs-config");
  return withPostHogConfig(config, {
    personalApiKey,
    projectId,
    host: process.env.POSTHOG_API_HOST || "https://us.posthog.com",
    sourcemaps: { releaseName: "montakun-video", releaseMode: "symbol-set", failOnError: false },
  })(phase, context);
}
