import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Foto landing memakai Unsplash dan Pinterest. next/image butuh pola host
  // eksplisit; tanpa ini gambar gagal dioptimalkan dan halaman menampilkan
  // galat "Invalid src prop". Semua host di bawah memakai HTTPS.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
        pathname: "/**",
      },
    ],
  },
  // Akses dev dari perangkat lain di LAN. Mencakup seluruh rentang private
  // RFC1918 karena IP DHCP/Wi-Fi bisa berpindah subnet; tanpa ini Next
  // memblokir /_next/* (HMR/hydration) dan UI interaktif tampak tidak merespons.
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "192.168.*.*",
    "10.*.*.*",
    "172.16.*.*",
    "172.17.*.*",
    "172.18.*.*",
    "172.19.*.*",
    "172.20.*.*",
    "172.21.*.*",
    "172.22.*.*",
    "172.23.*.*",
    "172.24.*.*",
    "172.25.*.*",
    "172.26.*.*",
    "172.27.*.*",
    "172.28.*.*",
    "172.29.*.*",
    "172.30.*.*",
    "172.31.*.*",
  ],
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
