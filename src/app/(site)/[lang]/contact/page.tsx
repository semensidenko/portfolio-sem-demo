import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactPage } from "@/components/ContactPage/ContactPage";
import { ScrollReveal } from "@/components/Reveal/ScrollReveal";
import { hasLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/i18n/metadata";
import { submitContact } from "../contact-action";

/** Заголовок, опис і мовні версії саме цієї сторінки (замінюють значення головної з layout.tsx). */
export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { contactPage, hero } = getDictionary(lang);

  return pageMetadata({ lang, path: "/contact", ...contactPage.meta, siteName: hero.name });
}

/** Сторінка «Контакти»: лише секції. Шапка, підвал і обгортка `<main>` — у layout.tsx. */
export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <ContactPage
        texts={t.contactPage}
        formTexts={t.contact}
        email={t.footer.email}
        newTab={t.footer.newTab}
        action={submitContact}
        privacyHref={localePath(lang, "/privacy")}
      />
      {/* Поява блоків при прокрутці: усередині сторінки, щоб запускалася вже після гідратації її вмісту. */}
      <ScrollReveal />
    </>
  );
}
