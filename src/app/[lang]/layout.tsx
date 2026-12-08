import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { defaultLocale, hasLocale, homePath, localePath, locales } from "@/i18n/config";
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

/**
 * Спільне для всіх сторінок: шапка, обгортка `<main>` і підвал (див. docs/layout.md).
 * Сторінки дають лише свої секції й шапку з підвалом не повторюють.
 */
export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased motion-safe:scroll-smooth`}>
      <body className="min-h-full font-sans">
        <Header
          logo={t.header.logo}
          items={t.header.nav}
          navLabels={t.header.navLabels}
          defaultLang={lang}
          // Перемикач мови веде на ту саму сторінку іншою мовою (/contact ↔ /en/contact).
          langSamePage
          langLabel={t.header.langLabel}
          ctaLabel={t.header.cta}
          // Кнопка запиту з будь-якої сторінки веде до форми на сторінці «Контакти».
          ctaHref={`${localePath(lang, "/contact")}#contact-form`}
          // Кнопка першого екрана головної; на сторінці без неї кнопка шапки видна одразу.
          ctaRevealAfterId="hero-cta"
        />
        {/* Сторінка лежить поверх підвалу (білим тлом), а підвал — під нею: наприкінці вона від'їжджає, як завіса. */}
        <main className="relative z-10 bg-canvas">{children}</main>
        <Footer
          emailLabel={t.footer.emailLabel}
          copied={t.footer.copied}
          email={t.footer.email}
          navLabel={t.footer.navLabel}
          nav={t.header.nav}
          channelsLabel={t.footer.channelsLabel}
          channels={t.footer.channels}
          newTab={t.footer.newTab}
          copyright={t.footer.copyright}
          toTop={t.footer.toTop}
        />
      </body>
    </html>
  );
}
