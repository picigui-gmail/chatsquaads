import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Desactivamos cacheComponents temporalmente para resolver el RegisterClientLocalizationsError
  // Este es un bug conocido en algunas builds de Next 16.2 cuando no hay i18n configurado.
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;
