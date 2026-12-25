import { notFound } from "next/navigation";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { About } from "@/components/About/About";
import { Contact } from "@/components/Contact/Contact";
import { Hero } from "@/components/Hero/Hero";
import { Packages } from "@/components/Packages/Packages";
import { Process } from "@/components/Process/Process";
import { getHeroCases } from "@/content/cases";
import { getWorkList } from "@/content/workReader";
import { hasLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { submitContact } from "./contact-action";

/** Головна: лише секції. Шапка, підвал і обгортка `<main>` — у layout.tsx. */
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  // Картка каруселі веде на сторінку кейса, якщо його опубліковано в Keystatic.
  const published = new Set((await getWorkList(lang)).map(({ slug }) => slug));

  return (
    <>
      <Hero
        // За цією кнопкою шапка вирішує, коли показати свою кнопку запиту (ctaRevealAfterId у layout.tsx).
        ctaId="hero-cta"
        name={t.hero.name}
        roleStrong={t.hero.roleStrong}
        roleRest={t.hero.roleRest}
        worksLabel={t.hero.worksLabel}
        worksHref={localePath(lang, "/work")}
        newTab={t.header.navLabels.newTab}
        title={t.hero.title}
        body={t.hero.body}
        ctaLabel={t.hero.cta}
        cases={getHeroCases(t, (slug) => (published.has(slug) ? localePath(lang, `/work/${slug}`) : undefined))}
        carouselLabel={t.hero.carousel.label}
        carouselLabels={t.hero.carousel}
      />
      <Packages
        label={t.packages.label}
        title={t.packages.title}
        body={t.packages.body}
        note={t.packages.note}
        packages={t.packages.items}
      />
      <Process label={t.process.label} title={t.process.title} body={t.process.body} steps={t.process.steps} />
      <About
        label={t.about.label}
        title={t.about.title}
        phrase={t.about.phrase}
        facts={t.about.facts}
        moreLabel={t.about.more}
        moreHref={localePath(lang, "/about")}
      />
      <Contact texts={t.contact} action={submitContact} pageHref={localePath(lang, "/contact")} privacyHref={localePath(lang, "/privacy")} />
      {/* Поява блоків при прокрутці: усередині сторінки, щоб запускалася вже після гідратації її вмісту. */}
      <ScrollReveal />
    </>
  );
}
