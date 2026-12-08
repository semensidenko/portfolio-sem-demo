import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutApproach } from "@/components/sections/AboutApproach/AboutApproach";
import { AboutCta } from "@/components/sections/AboutCta/AboutCta";
import { AboutExperience } from "@/components/sections/AboutExperience/AboutExperience";
import { AboutIntro } from "@/components/sections/AboutIntro/AboutIntro";
import { WORKS_HREF } from "@/content/cases";
import { defaultLocale, hasLocale, localePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

/** Заголовок, опис і мовні версії сторінки «Про мене» (замінюють значення головної з layout.tsx). */
export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { aboutPage } = getDictionary(lang);

  return {
    title: aboutPage.meta.title,
    description: aboutPage.meta.description,
    alternates: {
      canonical: localePath(lang, "/about"),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, localePath(l, "/about")])),
        "x-default": localePath(defaultLocale, "/about"),
      },
    },
  };
}

/** Сторінка «Про мене» (docs/about.md): лише секції. Шапка, підвал і `<main>` — у layout.tsx. */
export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { aboutPage: t, footer } = getDictionary(lang);

  return (
    <>
      <AboutIntro title={t.title} roles={t.roles} label={t.label} bio={t.bio} photoAlt={t.photoAlt} />
      <AboutExperience
        label={t.experience.label}
        title={t.experience.title}
        body={t.experience.body}
        linkLabel={t.experience.link}
        linkHref={WORKS_HREF}
        newTab={footer.newTab}
      />
      <AboutApproach label={t.approach.label} title={t.approach.title} items={t.approach.items} />
      <AboutCta label={t.cta.label} title={t.cta.title} buttonLabel={t.cta.button} href={`${localePath(lang, "/")}#contact`} />
    </>
  );
}
