import { uk } from "@/i18n/dictionaries/uk";
import { PlusIcon } from "../icons/PlusIcon";
import { TextLink } from "../TextLink/TextLink";
import { TypedPhrase } from "./TypedPhrase";

export interface AboutFact {
  label: string;
  value: string;
  /** Речення, яке відкривається під фактом. */
  text: string;
}

export interface AboutProps {
  /** Підпис над фразою: номер і назва розділу. */
  label?: string;
  /** Заголовок розділу для скрінрідерів (на екрані його роль грає підпис). */
  title?: string;
  /** Велика фраза-позиціонування, що друкується по літері. */
  phrase?: string;
  /** Факти під фразою: підпис, значення й речення, що відкривається. */
  facts?: AboutFact[];
  /** Текст посилання під фактами на сторінку «Про мене». */
  moreLabel?: string;
  /** Куди веде посилання (`/about` або `/en/about`). Без нього посилання немає. */
  moreHref?: string;
}

/**
 * Блок «Про мене» на головній (`#about`): підпис, велика фраза-позиціонування, що друкується
 * з блимаючим курсором, коли блок з'являється на екрані (TypedPhrase, як «design.» на першому
 * екрані), і чотири факти рядками з лінією над кожним. Рядок — рідний <details>: натискання плавно
 * відкриває під ним одне речення (утиліта `fold`), відкритий завжди лише один. Від `desk` (1024px)
 * підпис факту ліворуч, значення на лінії каруселі; вужче — одне під одним. Під фактами — TextLink
 * «Більше про мене» на сторінку «Про мене» (лише коли передано `moreHref`).
 */
export function About({
  label = uk.about.label,
  title = uk.about.title,
  phrase = uk.about.phrase,
  facts = uk.about.facts,
  moreLabel = uk.about.more,
  moreHref,
}: AboutProps) {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-header py-section text-ink">
      {/* Бічні поля як у першого екрана: 16px, від 1024px 30px старого макета. */}
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 desk:px-7.5">
        <p data-reveal="up" className="text-label text-ink-muted uppercase">
          {label}
        </p>
        <h2 id="about-title" className="sr-only">
          {title}
        </h2>
        <TypedPhrase text={phrase} className="text-section" />
        {/* mt-8 + gap-8 = 64px: між фразою й фактами вдвічі більше, ніж між підписом і фразою. */}
        <ul className="mt-8">
          {facts.map((fact) => (
            // Лінія над фактом малюється зліва направо, факти виходять по черзі (ScrollReveal).
            <li key={fact.label} data-reveal="line" className="border-t border-ink">
              {/* Спільний name: відкриваєш один факт — інший закривається. */}
              <details name="about-facts" className="group fold">
                <summary className="block cursor-pointer list-none py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  {/* Плюс — звичайна частина рядка, не absolute: текст займає всю ширину, а -ml-6 (ширина
                      іконки) ставить плюс поверх його правого краю. Так він праворуч у будь-якому браузері. */}
                  {/* Плюс — по центру пункту; від desk підпис і значення в одному рядку, тож плюс — урівень із ним. */}
                  <span className="flex items-center desk:items-start">
                    <span className="grid w-full shrink-0 gap-2 desk:grid-cols-hero desk:gap-0">
                      <span className="text-body text-ink-muted transition-colors duration-200 group-open:text-ink group-hover:text-ink desk:col-span-5">
                        {fact.label}
                      </span>
                      {/* pr-10 — місце для плюса: 24px іконка + 16px проміжок. */}
                      <span className="pr-10 text-heading desk:col-start-7">{fact.value}</span>
                    </span>
                    <PlusIcon className="-ml-6 size-6 shrink-0 transition-transform duration-500 ease-soft group-open:rotate-45" />
                  </span>
                </summary>
                <div className="overflow-hidden">
                  <div className="grid pb-6 desk:grid-cols-hero">
                    <p className="pr-10 text-body text-pretty text-ink-muted desk:col-start-7">{fact.text}</p>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
        {moreHref && (
          <TextLink href={moreHref} data-reveal="up" className="self-start">
            {moreLabel}
          </TextLink>
        )}
      </div>
    </section>
  );
}
