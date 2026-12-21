/** @type {import('next').NextConfig} */
const nextConfig = {
  // Loaded from node_modules at run time instead of bundled (ESM and WebAssembly packages).
  serverExternalPackages: ['hyparquet', 'hyparquet-compressors', 'cheerio', 'robots-parser', 'postgres', 'fflate'],
  // No login (John, Dec 20, 2026): the login page is gone for good; any old
  // /login link or bookmark lands straight on the home screen.
  async redirects() {
    return [{ source: '/login', destination: '/', permanent: true }]
  },
  webpack: (config) => {
    // The Stage 1 code imports "./x.js" for "./x.ts" (Node style); let webpack find the .ts file.
    config.resolve.extensionAlias = { '.js': ['.ts', '.tsx', '.js'] }
    return config
  },
}
export default nextConfig
