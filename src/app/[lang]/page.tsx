import { notFound } from "next/navigation";
import { Contact } from "@/components/Contact/Contact";
import { Header } from "@/components/Header/Header";
import { Hero } from "@/components/Hero/Hero";
import { Packages } from "@/components/Packages/Packages";
import { Works } from "@/components/Works/Works";
import { getHeroCases, getWorks } from "@/content/cases";
import { hasLocale, homePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { submitContact } from "./contact-action";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const langHrefs = Object.fromEntries(locales.map((l) => [l, homePath(l)]));

  return (
    <>
      {/* Як у старому макеті: пункт «Роботи» підкреслений. */}
      <Header
        logo={t.header.logo}
        items={t.header.nav}
        navLabels={t.header.navLabels}
        activeHref="#works"
        defaultLang={lang}
        langHrefs={langHrefs}
        langLabel={t.header.langLabel}
        ctaLabel={t.header.cta}
        ctaRevealAfterId="hero-cta"
      />
      <main>
        <Hero
          ctaId="hero-cta"
          name={t.hero.name}
          roleStrong={t.hero.roleStrong}
          roleRest={t.hero.roleRest}
          worksLabel={t.hero.worksLabel}
          title={t.hero.title}
          body={t.hero.body}
          ctaLabel={t.hero.cta}
          cases={getHeroCases(t)}
          carouselLabel={t.hero.carousel.label}
          carouselLabels={t.hero.carousel}
        />
        <Works label={t.works.label} title={t.works.title} body={t.works.body} items={getWorks(t)} />
        <Packages
          label={t.packages.label}
          title={t.packages.title}
          body={t.packages.body}
          ctaLabel={t.packages.cta}
          note={t.packages.note}
          packages={t.packages.items}
        />
        <Contact texts={t.contact} action={submitContact} />
      </main>
    </>
  );
}
