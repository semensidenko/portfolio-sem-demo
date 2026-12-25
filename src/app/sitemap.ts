import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/siteUrl";
import { getPublishedWorks } from "@/content/workReader";
import { defaultLocale, localePath, locales } from "@/i18n/config";

/**
 * Список сторінок для Google: `/sitemap.xml`. Кожна сторінка — обома мовами, зі зв'язком між ними.
 * Опубліковані кейси додаються самі; нову сторінку сайту вписуємо в `pages`.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const works = await getPublishedWorks(defaultLocale);
  const pages = ["/", "/work", ...works.map(({ slug }) => `/work/${slug}`), "/about", "/contact", "/privacy"];
  const url = (path: string) => new URL(path, siteUrl).href;

  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: url(localePath(lang, page)),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, url(localePath(l, page))])) },
    })),
  );
}
