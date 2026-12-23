import type { Metadata } from "next";
import { defaultLocale, localePath, locales } from "./config";
import type { Locale } from "./config";

/** Спільна картинка для шерингу (JPG 1200×630): для всіх сторінок, крім кейсів зі своєю. */
const SHARE_IMAGE = { url: "/images/share.jpg", width: 1200, height: 630 };

interface PageMeta {
  lang: Locale;
  /** Адреса сторінки без мови: `/`, `/about`, `/work/fwd`. */
  path: string;
  title: string;
  description?: string;
  /** Ім'я автора сайту потрібною мовою. */
  siteName: string;
  /** Своя картинка для шерингу (JPG або PNG). */
  image?: { src: string; width: number; height: number } | null;
}

/** Заголовок, опис, мовні версії й картка для месенджерів (Open Graph) однієї сторінки. */
export const pageMetadata = ({ lang, path, title, description, siteName, image }: PageMeta): Metadata => ({
  title,
  description,
  alternates: {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])),
      "x-default": localePath(defaultLocale, path),
    },
  },
  openGraph: {
    type: "website",
    siteName,
    locale: lang === "uk" ? "uk_UA" : "en_US",
    url: localePath(lang, path),
    title,
    description,
    images: [image ? { url: image.src, width: image.width, height: image.height, alt: title } : { ...SHARE_IMAGE, alt: siteName }],
  },
  twitter: { card: "summary_large_image" },
});

/** Заголовок сторінки 404. Адрес мовних версій і канонічної немає: такої сторінки не існує. */
export const notFoundMetadata = (title: string): Metadata => ({
  title,
  description: null,
  alternates: { canonical: null, languages: {} },
});
