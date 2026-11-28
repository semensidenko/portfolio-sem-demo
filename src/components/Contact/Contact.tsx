import { Fragment } from "react";
import { uk } from "@/i18n/dictionaries/uk";
import { ContactForm } from "./ContactForm";
import type { ContactAction, ContactTexts } from "./ContactForm";

export interface ContactProps {
  /** Тексти блоку й форми — розділ `contact` словника мови. */
  texts?: ContactTexts;
  /** Серверна функція форми. На сайті — `submitContact` з `src/app/[lang]/contact-action.ts`. */
  action: ContactAction;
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
 * Ліворуч шість кроків роботи на всю висоту блоку: перша пара вгорі, остання на рівні кнопки.
 * Від `desk` (1100px) — сітка першого екрана, вужче — усе одне під одним, кроки внизу.
 */
export function Contact({ texts = uk.contact, action }: ContactProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-header bg-surface py-section text-ink"
    >
      {/* Бічні поля як у першого екрана: 16px, від 1100px 30px старого макета. */}
      <div className="mx-auto grid max-w-page gap-8 px-4 desk:grid-cols-hero desk:gap-x-0 desk:px-7.5">
        {/* Усе праворуч стоїть на одній лінії — лінії каруселі кейсів першого екрана. */}
        <div className="flex flex-col gap-8 desk:col-start-7 desk:row-start-1">
          <div className="flex flex-col gap-6">
            <p className="text-label text-ink-muted uppercase">{texts.label}</p>
            <h2 id="contact-title" className="text-poster whitespace-pre-line">
              {texts.title}
            </h2>
            <p className="text-lead text-ink-muted uppercase">
              <Emphasis text={texts.intro} />
              <span aria-hidden="true"> ↘</span>
            </p>
          </div>
          <ContactForm texts={texts} action={action} />
        </div>

        {/* Кроки роботи — орієнтири по кутах блоку: перша пара на рівні підпису, остання — на рівні кнопки. */}
        <ol className="grid grid-cols-2 gap-x-4 gap-y-3 desk:col-span-3 desk:col-start-1 desk:row-start-1 desk:grid-rows-3 desk:gap-y-0">
          {texts.steps.map((step, i) => (
            <li
              key={step}
              className={`text-caption text-ink-muted uppercase ${i >= 4 ? "desk:self-end" : i >= 2 ? "desk:self-center" : ""}`}
            >
              <span className="mr-2 font-bold text-ink">{String(i + 1).padStart(2, "0")}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
