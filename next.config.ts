import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Admins upload receipts and reports through server actions.
  experimental: { serverActions: { bodySizeLimit: '10mb' } },
  // The public showcase page is a static file; serve it at the root.
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/landing.html' }], afterFiles: [], fallback: [] }
  },
}

export default nextConfig
