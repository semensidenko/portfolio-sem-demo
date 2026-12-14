import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutCta } from "@/components/sections/AboutCta/AboutCta";
import { CaseBody } from "@/components/sections/CaseBody/CaseBody";
import { CaseIntro } from "@/components/sections/CaseIntro/CaseIntro";
import { CaseNext } from "@/components/sections/CaseNext/CaseNext";
import { getWorkCase, getWorkList } from "@/content/workReader";
import { defaultLocale, hasLocale, localePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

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
  const works = await getWorkList(defaultLocale);
  return works.length > 0 ? works.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

/** Заголовок, опис і мовні версії сторінки кейса. */
export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const work = await getWorkCase(slug, lang);
  if (!work) return {};
  const path = `/work/${slug}`;

  return {
    title: `${work.title} — ${getDictionary(lang).hero.name}`,
    description: work.summary || undefined,
    alternates: {
      canonical: localePath(lang, path),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])),
        "x-default": localePath(defaultLocale, path),
      },
    },
  };
}

/** Сторінка кейса (docs/work.md): кейс із Keystatic. Шапка, підвал і `<main>` — у layout.tsx. */
export default async function WorkPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const work = await getWorkCase(slug, lang);
  if (!work) notFound();

  const { casePage: t } = getDictionary(lang);
  const works = await getWorkList(lang);
  // Після останнього кейса — знову перший; якщо кейс один, блоку немає.
  const next = works[(works.findIndex((item) => item.slug === slug) + 1) % works.length];

  return (
    <>
      <CaseIntro
        title={work.title}
        format={work.format}
        sphere={work.sphere}
        summary={work.summary}
        cover={work.cover}
        coverAlt={work.coverAlt || work.title}
        labels={t.labels}
      />
      <CaseBody content={work.content} />
      {next && next.slug !== slug && (
        <CaseNext label={t.next} title={next.title} href={localePath(lang, `/work/${next.slug}`)} />
      )}
      <AboutCta
        id="case-cta"
        label={t.cta.label}
        title={t.cta.title}
        buttonLabel={t.cta.button}
        href={localePath(lang, "/contact")}
      />
    </>
  );
}
