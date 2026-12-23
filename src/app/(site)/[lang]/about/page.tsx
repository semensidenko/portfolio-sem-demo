import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { AboutApproach } from "@/components/sections/AboutApproach/AboutApproach";
import { AboutCta } from "@/components/sections/AboutCta/AboutCta";
import { AboutExperience } from "@/components/sections/AboutExperience/AboutExperience";
import { AboutIntro } from "@/components/sections/AboutIntro/AboutIntro";
import { AboutTools } from "@/components/sections/AboutTools/AboutTools";
import { WORKS_HREF } from "@/content/cases";
import { hasLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/i18n/metadata";

/** Заголовок, опис і мовні версії сторінки «Про мене» (замінюють значення головної з layout.tsx). */
export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { aboutPage, hero } = getDictionary(lang);

  return pageMetadata({ lang, path: "/about", ...aboutPage.meta, siteName: hero.name });
}

/** Сторінка «Про мене» (docs/about.md): лише секції. Шапка, підвал і `<main>` — у layout.tsx. */
export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { aboutPage: t, contact, footer } = getDictionary(lang);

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
      <AboutTools label={t.tools.label} title={t.tools.title} items={t.tools.items} />
      <AboutCta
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
