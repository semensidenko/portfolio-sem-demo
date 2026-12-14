import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keystatic у GitHub-режимі відкриває локальну адмінку на 127.0.0.1, а не на localhost.
  allowedDevOrigins: ["127.0.0.1"],
  // Storybook збирається в public/storybook і відкривається за адресою /storybook.
  // Next.js не віддає index.html для теки, а Storybook вантажить файли відносними шляхами,
  // тому /storybook (і /storybook/) переадресовуємо прямо на /storybook/index.html.
  async redirects() {
    return [{ source: "/storybook", destination: "/storybook/index.html", permanent: false }];
  },
  // 75 — звичайні картинки, 95 — роботи (кейси, обкладинки): на них видно дрібні тексти макетів.
  // raw.githubusercontent.com — лише для превʼю чернеток: картинка ще не на сайті, а вже в репозиторії.
  images: {
    qualities: [75, 95],
    remotePatterns: [new URL("https://raw.githubusercontent.com/semensidenko/portfolio-sem-demo/**")],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
