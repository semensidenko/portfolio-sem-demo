import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactPage } from "@/components/ContactPage/ContactPage";
import { defaultLocale, hasLocale, localePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { submitContact } from "../contact-action";

/** Заголовок, опис і мовні версії саме цієї сторінки (замінюють значення головної з layout.tsx). */
export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { contactPage } = getDictionary(lang);

  return {
    title: contactPage.meta.title,
    description: contactPage.meta.description,
    alternates: {
      canonical: localePath(lang, "/contact"),
      languages: {
        ...Object.fromEntries(locales.map((l) => [l, localePath(l, "/contact")])),
        "x-default": localePath(defaultLocale, "/contact"),
      },
    },
  };
}

/** Сторінка «Контакти»: лише секції. Шапка, підвал і обгортка `<main>` — у layout.tsx. */
export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <ContactPage
      texts={t.contactPage}
      formTexts={t.contact}
      email={t.footer.email}
      newTab={t.footer.newTab}
      action={submitContact}
    />
  );
}
