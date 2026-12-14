import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutCta } from "@/components/sections/AboutCta/AboutCta";
import { WorkIntro } from "@/components/sections/WorkIntro/WorkIntro";
import { WorkList } from "@/components/sections/WorkList/WorkList";
import { getWorkList } from "@/content/workReader";
import { defaultLocale, hasLocale, localePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

/** Заголовок, опис і мовні версії сторінки «Роботи». */
export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { workPage } = getDictionary(lang);

  return {
    title: workPage.meta.title,
    description: workPage.meta.description,
    alternates: {
      canonical: localePath(lang, "/work"),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, localePath(l, "/work")])),
        "x-default": localePath(defaultLocale, "/work"),
      },
    },
  };
}

/** Сторінка «Роботи» (docs/work.md): усі опубліковані кейси з Keystatic. Шапка, підвал і `<main>` — у layout.tsx. */
export default async function WorksPage({ params }: PageProps<"/[lang]/work">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { workPage: t, casePage } = getDictionary(lang);
  const works = await getWorkList(lang);

  return (
    <>
      <WorkIntro title={t.title} body={t.body} />
      <WorkList
        title={t.listTitle}
        items={works.map(({ slug, ...work }) => ({
          ...work,
          coverAlt: work.coverAlt || work.title,
          href: localePath(lang, `/work/${slug}`),
        }))}
      />
      <AboutCta
        id="work-cta"
        label={casePage.cta.label}
        title={casePage.cta.title}
        buttonLabel={casePage.cta.button}
        href={localePath(lang, "/contact")}
      />
    </>
  );
}
