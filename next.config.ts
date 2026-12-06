import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingExcludes: {
    '*': ['./presets/**', './exports/**', './assets/**', './.cache/**'],
  },
};

export default nextConfig;
