import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { PrivacyIntro } from "@/components/sections/PrivacyIntro/PrivacyIntro";
import { PrivacyText } from "@/components/sections/PrivacyText/PrivacyText";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/i18n/metadata";

/** Заголовок, опис і мовні версії сторінки політики. */
export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { privacyPage, hero } = getDictionary(lang);

  return pageMetadata({ lang, path: "/privacy", ...privacyPage.meta, siteName: hero.name });
}

/** Політика конфіденційності (docs/privacy.md). Шапка, підвал і `<main>` — у layout.tsx. */
export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { privacyPage: t, footer } = getDictionary(lang);

  return (
    <>
      <PrivacyIntro label={t.label} title={t.title} body={t.intro} updated={t.updated} />
      <PrivacyText items={t.items} email={footer.email} newTab={footer.newTab} />
      {/* Поява блоків при прокрутці: усередині сторінки, щоб запускалася вже після гідратації її вмісту. */}
      <ScrollReveal />
    </>
  );
}
