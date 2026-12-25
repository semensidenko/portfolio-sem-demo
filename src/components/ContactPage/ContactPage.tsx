import { uk } from "@/i18n/dictionaries/uk";
import { ContactChannels } from "../ContactChannels/ContactChannels";
import { ContactForm } from "../Contact/ContactForm";
import { PageEnter } from "../PageEnter/PageEnter";
import { RevealWords } from "../Reveal/RevealWords";
import type { ContactAction, ContactTexts } from "../Contact/ContactForm";

export interface ContactPageProps {
  /** Тексти сторінки — розділ `contactPage` словника мови. */
  texts?: typeof uk.contactPage;
  /** Тексти форми — розділ `contact` словника (та сама форма, що на головній). */
  formTexts?: ContactTexts;
  /** Пошта (з розділу `footer`). */
  email?: string;
  /** Примітка «відкриється в новій вкладці» для скрінрідера. */
  newTab?: string;
  /** Серверна функція форми. На сайті — `submitContact` з `src/app/(site)/[lang]/contact-action.ts`. */
  action: ContactAction;
  /** Адреса політики конфіденційності: рядок біля кнопки форми. */
  privacyHref?: string;
}

/** Поля сторінки як у першого екрана: 16px, від 1024px 30px старого макета. */
const container = "mx-auto max-w-page px-4 desk:px-7.5";

/**
 * Сторінка «Контакти» (/contact): три секції зверху вниз (див. docs/contact.md).
 * 1. `#contact-intro` — заголовок і підзаголовок на всю ширину контенту.
 * 2. `#contact-channels` — пошта, кнопка копіювання, LinkedIn, Behance, Dribbble, Telegram (ContactChannels).
 * 3. `#contact-form` — «Або напишіть тут» і та сама форма заявки, що на головній (ContactForm).
 * Від 1024px канали в рядок, а заголовок форми ліворуч від неї; вужче — одна колонка.
 */
export function ContactPage({
  texts = uk.contactPage,
  formTexts = uk.contact,
  email = uk.footer.email,
  newTab = uk.footer.newTab,
  action,
  privacyHref,
}: ContactPageProps) {
  return (
    <>
      <PageEnter id="contact-intro" className={`${container} flex flex-col gap-6 pt-section pb-8`}>
        <h1 className="text-poster text-ink">
          <RevealWords enter text={texts.title} />
        </h1>
        <p data-enter="text" className="text-lead text-ink-muted">
          {texts.intro}
        </p>
      </PageEnter>

      <section id="contact-channels" aria-labelledby="contact-channels-title" className={`${container} py-8`}>
        <h2 id="contact-channels-title" className="sr-only">
          {texts.channelsTitle}
        </h2>
        {/* Лінії над і під каналами малюються, пошта, кнопка й канали виходять по черзі (ScrollReveal). */}
        <div data-reveal="line" className="border-t border-line py-8">
          <ContactChannels
            email={email}
            emailLabel={texts.emailLabel}
            copyLabel={texts.copy}
            copiedLabel={texts.copied}
            channels={texts.channels}
            newTab={newTab}
          />
        </div>
        <div data-reveal="line" aria-hidden="true" className="border-t border-line" />
      </section>

      <section
        id="contact-form"
        aria-labelledby="contact-form-title"
        className={`${container} grid scroll-mt-header gap-8 pt-8 pb-section lg:grid-cols-2`}
      >
        <h2 id="contact-form-title" className="text-heading text-ink">
          <RevealWords text={texts.formTitle} />
        </h2>
        <ContactForm texts={formTexts} action={action} privacyHref={privacyHref} />
      </section>
    </>
  );
}
