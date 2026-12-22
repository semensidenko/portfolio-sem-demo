import { Fragment } from "react";
import { uk } from "@/i18n/dictionaries/uk";
import { Button } from "../Button/Button";
import { ArrowIcon } from "../icons/ArrowIcon";
import { PackageCard } from "../PackageCard/PackageCard";
import { RevealWords } from "../Reveal/RevealWords";
import type { PackageCardProps } from "../PackageCard/PackageCard";

export interface PackagesProps {
  /** Підпис над заголовком: номер і назва розділу. */
  label?: string;
  /** Заголовок розділу (великими літерами робить компонент). Перенос рядка — символ `\n`. */
  title?: string;
  /** Текст праворуч від заголовка: що входить в обидва формати. */
  body?: string;
  /** Текст кнопки запиту. */
  ctaLabel?: string;
  /** Куди веде кнопка запиту. */
  ctaHref?: string;
  /** Примітка під картками: вартість і від чого залежить термін. */
  note?: string;
  /** Картки пакетів. */
  packages?: PackageCardProps[];
}

/**
 * Блок «Пакети» на головній: підпис, великий заголовок ліворуч, текст і кнопка праворуч,
 * три картки PackageCard і примітка про вартість. Вирівняний ліворуч, як перший екран.
 * Стрілка «→» у заголовку — та сама, що в кружках кнопок (ArrowIcon), заввишки з великі літери; для скрінрідера її немає.
 * Від `desk` (1024px) заголовок і текст в один ряд, картки в три колонки; вужче — усе одне під одним.
 */
export function Packages({
  label = "02 / Пакети",
  title = "Лендінг або сайт\n→ під вашу задачу",
  body = "Проєктую дизайн, готовий до розробки: версії для комп'ютера й телефона, 2 раунди правок і файл у Figma.",
  ctaLabel = "Розповісти про проєкт",
  ctaHref = "#contact",
  note = "Вартість називаю після розмови, в індивідуальній пропозиції. Термін залежить від того, чи готові тексти, логотип і фото.",
  packages = uk.packages.items,
}: PackagesProps) {
  return (
    <section id="packages" aria-labelledby="packages-title" className="scroll-mt-header py-section">
      {/* Бічні поля як у першого екрана: 16px, від 1024px 30px старого макета. */}
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 desk:px-7.5">
        {/* Сітка першого екрана: текст і кнопка праворуч починаються на одній лінії з каруселлю кейсів. */}
        <div className="grid gap-6 desk:grid-cols-hero desk:items-end desk:gap-x-0">
          <div className="flex flex-col gap-4 desk:col-span-5 desk:col-start-1">
            <p data-reveal="up" className="text-label text-ink-muted uppercase">
              {label}
            </p>
            <h2 id="packages-title" className="text-section whitespace-pre-line text-ink uppercase">
              {/* З'являється по словах. Кожна «→» у заголовку стає стрілкою сайту (скрінрідер її не читає).
                  Розмір — від шрифту (em), тому стиль, а не клас: поле 0.9em, а сама стрілка в ньому —
                  висотою з великі літери, на базовій лінії. */}
              <RevealWords
                text={title}
                srText={title.replace(/→\s*/g, "")}
                renderWord={(word) =>
                  word.split("→").map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && (
                        <span className="inline-block" style={{ width: "0.9em", height: "0.9em", verticalAlign: "-0.07em" }}>
                          <ArrowIcon className="size-full" />
                        </span>
                      )}
                      {part}
                    </Fragment>
                  ))
                }
              />
            </h2>
          </div>
          <div data-reveal="up" className="flex flex-col items-start gap-6 desk:col-start-7">
            <p className="text-body text-ink-muted">{body}</p>
            <Button href={ctaHref}>{ctaLabel}</Button>
          </div>
        </div>

        <ul className="grid gap-4 desk:grid-cols-3">
          {packages.map((p) => (
            // Картки виходять по черзі (ScrollReveal).
            <li key={p.number} data-reveal="up" className="flex flex-col">
              {/* Темна картка «Не знаю, що обрати» — з анімованим тлом із точок. */}
              <PackageCard {...p} dots={p.tone === "dark" || p.dots} />
            </li>
          ))}
        </ul>

        <p data-reveal="up" className="text-body text-ink-muted">
          {note}
        </p>
      </div>
    </section>
  );
}
