import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { AboutCta } from "@/components/sections/AboutCta/AboutCta";
import { CaseBody } from "@/components/sections/CaseBody/CaseBody";
import { CaseIntro } from "@/components/sections/CaseIntro/CaseIntro";
import { CaseOthers } from "@/components/sections/CaseOthers/CaseOthers";
import { getPublishedWorks, getWorkCase, getWorkList } from "@/content/workReader";
import { defaultLocale, hasLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/i18n/metadata";

/**
 * Сторінка кейса цілком статична. Для адреси, якої не було під час збірки, Next спершу чекає результату,
 * а не віддає порожню заготовку: тому невідомий кейс чи чернетка дають справжню 404.
 * Через це чекання перевірку миттєвих переходів вимкнено.
 */
export const ensureStatic = "navigation";
export const instant = false;

/**
 * Сторінки всіх опублікованих кейсів збираються заздалегідь. Next вимагає хоча б одну адресу,
 * тому, поки кейсів немає, даємо адресу, якої не може бути в Keystatic: вона показує 404.
 */
export async function generateStaticParams() {
  const works = await getPublishedWorks(defaultLocale);
  return works.length > 0 ? works.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

/** Заголовок, опис і мовні версії сторінки кейса. */
export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const work = await getWorkCase(slug, lang);
  // Саме тут, а не порожній опис: тоді й заголовок вкладки береться з not-found.tsx.
  if (!work) notFound();
  const siteName = getDictionary(lang).hero.name;

  return pageMetadata({
    lang,
    path: `/work/${slug}`,
    title: `${work.title} — ${siteName}`,
    description: work.summary || undefined,
    siteName,
    image: work.shareImage,
  });
}

/** Сторінка кейса (docs/work.md): кейс із Keystatic. Шапка, підвал і `<main>` — у layout.tsx. */
export default async function WorkPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const work = await getWorkCase(slug, lang);
  if (!work) notFound();

  const { casePage: t, contact } = getDictionary(lang);
  const works = await getWorkList(lang);
  // Два наступні кейси за порядком; після останнього — знову перші.
  const index = works.findIndex((item) => item.slug === slug);
  const others = [...works.slice(index + 1), ...works.slice(0, index)].slice(0, 2);

  return (
    <>
      <CaseIntro
        title={work.title}
        role={work.role}
        year={work.year}
        tags={work.tags}
        format={work.format}
        sphere={work.sphere}
        summary={work.summary}
        cover={work.cover}
        coverAlt={work.coverAlt || work.title}
        labels={t.labels}
      />
      <CaseBody content={work.content} />
      <CaseOthers
        title={t.others}
        items={others.map((item) => ({
          title: item.title,
          href: localePath(lang, `/work/${item.slug}`),
          role: item.role,
          year: item.year,
          cover: item.cover,
          coverAlt: item.coverAlt || item.title,
        }))}
      />
      <AboutCta
        id="case-cta"
        label={t.cta.label}
        title={t.cta.title}
        body={t.cta.body}
        replyTime={contact.replyTime}
        buttonLabel={t.cta.button}
        href={localePath(lang, "/contact")}
      />
      {/* Поява блоків при прокрутці: усередині сторінки, щоб запускалася вже після гідратації її вмісту. */}
      <ScrollReveal />
    </>
  );
}
