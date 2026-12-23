import type { Metadata } from "next";
import { lang } from "next/root-params";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { NotFoundIntro } from "@/components/sections/NotFoundIntro/NotFoundIntro";
import { defaultLocale, hasLocale, homePath, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { notFoundMetadata } from "@/i18n/metadata";

/** Мова сторінки: `not-found` не отримує params, тож беремо її з адреси напряму. */
async function getLocale() {
  const current = await lang();
  return current && hasLocale(current) ? current : defaultLocale;
}

export async function generateMetadata(): Promise<Metadata> {
  return notFoundMetadata(getDictionary(await getLocale()).notFound.metaTitle);
}

/**
 * Сторінка 404 (docs/404.md): для `notFound()` на будь-якій сторінці сайту й для невідомих адрес
 * (їх ловить `[...rest]/page.tsx`). Шапка, підвал і `<main>` — у layout.tsx.
 */
export default async function NotFound() {
  const locale = await getLocale();
  const t = getDictionary(locale).notFound;

  return (
    <>
      <NotFoundIntro
        label={t.label}
        title={t.title}
        body={t.body}
        homeLabel={t.home}
        homeHref={homePath(locale)}
        worksLabel={t.works}
        worksHref={localePath(locale, "/work")}
      />
      <ScrollReveal />
    </>
  );
}
