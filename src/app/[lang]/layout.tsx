import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { defaultLocale, hasLocale, homePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { fontVariables } from "../fonts";
import "../globals.css";

/** Обидві мови збираються заздалегідь як статичні сторінки. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Заголовок і опис потрібною мовою та зв'язок мовних версій для пошуку (hreflang). */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = getDictionary(lang);

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: homePath(lang),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, homePath(l)])),
        "x-default": homePath(defaultLocale),
      },
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased motion-safe:scroll-smooth`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
