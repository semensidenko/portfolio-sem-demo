import { Fragment } from "react";
import { uk } from "@/i18n/dictionaries/uk";
import { RevealWords } from "../Reveal/RevealWords";
import { ContactForm } from "./ContactForm";
import { ContactFigure } from "./ContactFigure";
import type { ContactFigureKind } from "./ContactFigure";
import type { ContactAction, ContactTexts } from "./ContactForm";

export interface ContactProps {
  /** Тексти блоку й форми — розділ `contact` словника мови. */
  texts?: ContactTexts;
  /** Серверна функція форми. На сайті — `submitContact` з `src/app/(site)/[lang]/contact-action.ts`. */
  action: ContactAction;
  /** Фігура з пилу ліворуч: літачок, конверт, бульбашка, двоє або аркуш (див. ContactFigure). */
  figure?: ContactFigureKind;
  /** Адреса сторінки «Контакти». Якщо задано, під формою — рядок із посиланням на неї (`pageLead` і `pageLink`). */
  pageHref?: string;
  /** Адреса політики конфіденційності: рядок біля кнопки форми. */
  privacyHref?: string;
}

/** Текст, де слова між `**` виділено жирним і кольором `ink`. */
function Emphasis({ text }: { text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-bold text-ink">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/**
 * Блок «Контакти» на головній (якір `#contact`): світле тло `surface`. Праворуч, на лінії
 * каруселі кейсів, — підпис, великий заголовок, фраза з виділеними словами й форма заявки.
 * Ліворуч паперовий літачок з пилу (ContactFigure): збирається, коли блок з'являється, курсор
 * розносить пил, після надсилання заявки літачок відлітає. Від `desk` (1024px) — сітка першого
 * екрана; вужче — усе одне під одним, без літачка.
 */
export function Contact({ texts = uk.contact, action, figure = "plane", pageHref, privacyHref }: ContactProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate scroll-mt-header overflow-hidden bg-surface py-section text-ink"
    >
      {/* Полотно на весь блок: пил може розлетітися під заголовок і форму. */}
      <ContactFigure figure={figure} className="hidden desk:block" />
      {/* Бічні поля як у першого екрана: 16px, від 1024px 30px старого макета. */}
      <div className="mx-auto grid max-w-page gap-8 px-4 desk:grid-cols-hero desk:gap-x-0 desk:px-7.5">
        {/* Усе праворуч стоїть на одній лінії — лінії каруселі кейсів першого екрана. */}
        <div className="flex flex-col gap-8 desk:col-start-7 desk:row-start-1">
          <div className="flex flex-col gap-6">
            <p data-reveal="up" className="text-label text-ink-muted uppercase">
              {texts.label}
            </p>
            <h2 id="contact-title" className="text-poster whitespace-pre-line">
              <RevealWords text={texts.title} />
            </h2>
            <p data-reveal="up" className="text-lead text-ink-muted uppercase">
              <Emphasis text={texts.intro} />
            </p>
          </div>
          {/* Рядки форми виходять по черзі: `data-reveal` — усередині ContactForm. */}
          <ContactForm texts={texts} action={action} privacyHref={privacyHref} />
          {/* Інші канали — на окремій сторінці; посилання всередині речення. */}
          {pageHref && (
            <p data-reveal="up" className="text-body text-ink-muted">
              {texts.pageLead}{" "}
              <a
                href={pageHref}
                className="font-bold text-ink underline hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {texts.pageLink}
              </a>
            </p>
          )}
        </div>

        {/* Місце літачка: його центр і розмір рахуються від цього блоку (колонки 1–5). */}
        <div data-matter-anchor aria-hidden="true" className="hidden desk:col-span-5 desk:col-start-1 desk:row-start-1 desk:block" />
      </div>
    </section>
  );
}
