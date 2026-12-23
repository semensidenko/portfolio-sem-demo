import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { AboutCta } from "@/components/sections/AboutCta/AboutCta";
import { WorkIntro } from "@/components/sections/WorkIntro/WorkIntro";
import { WorkList } from "@/components/sections/WorkList/WorkList";
import { getWorkList } from "@/content/workReader";
import { hasLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/i18n/metadata";

/** Заголовок, опис і мовні версії сторінки «Роботи». */
export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { workPage, hero } = getDictionary(lang);

  return pageMetadata({ lang, path: "/work", ...workPage.meta, siteName: hero.name });
}

/** Сторінка «Роботи» (docs/work.md): усі опубліковані кейси з Keystatic. Шапка, підвал і `<main>` — у layout.tsx. */
export default async function WorksPage({ params }: PageProps<"/[lang]/work">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { workPage: t, casePage, contact } = getDictionary(lang);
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
        body={casePage.cta.body}
        replyTime={contact.replyTime}
        buttonLabel={casePage.cta.button}
        href={localePath(lang, "/contact")}
      />
      {/* Поява блоків при прокрутці: усередині сторінки, щоб запускалася вже після гідратації її вмісту. */}
      <ScrollReveal />
    </>
  );
}
