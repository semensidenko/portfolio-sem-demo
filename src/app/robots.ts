import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/siteUrl";

/** Правила для пошуковиків: `/robots.txt`. Сайт відкритий, службові частини (адмінка, API, Storybook) — ні. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/", "/storybook"] },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
