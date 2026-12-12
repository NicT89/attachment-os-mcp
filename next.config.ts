import type { NextConfig } from 'next';
const sensitive = [{key:'Cache-Control',value:'private, no-store'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'}];
const nextConfig: NextConfig = {
  async headers() { return [
    { source:'/save', headers:sensitive },
    { source:'/account', headers:sensitive },
    { source:'/api/save', headers:sensitive },
    { source:'/api/account', headers:sensitive },
  ]; },
};
export default nextConfig;
