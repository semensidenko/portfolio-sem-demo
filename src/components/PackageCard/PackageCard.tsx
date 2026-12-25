import Image from "next/image";
import type { StaticImageData } from "next/image";
import { ArrowIcon } from "../icons/ArrowIcon";
import { DotField } from "./DotField";

export type PackageCardTone = "light" | "dark";

export interface PackageCardProps {
  /** Номер картки: «01». */
  number: string;
  /** Категорія під номером: «Одна сторінка». */
  category: string;
  /** Назва формату: «Лендінг». Перенос рядка — символ `\n`. */
  title: string;
  /** Для кого цей формат, одне речення. */
  description: string;
  /** Факти внизу картки, через «/»: «1 сторінка», «1–2 тижні», «Figma». */
  facts: string[];
  /** Куди веде картка: зараз форма запиту (`#contact`). */
  href: string;
  /** `light` — пакет (рамка `line`); `dark` — акцентна картка «Не знаю, що обрати» (заливка `accent`). */
  tone?: PackageCardTone;
  /**
   * Картинка-тло картки (імпорт з `src/assets`), декоративна. Для темної картки: текст лишається
   * світлим поверх темної картинки. При наведенні картинка повільно наближається.
   */
  image?: StaticImageData;
  /**
   * Анімоване тло з дрібного пилу (для темної картки): пил сам повільно пливе, а курсор
   * здуває його, як вітер; пилинки поволі повертаються на місця.
   */
  dots?: boolean;
}

// Наведення й натискання — лише з мишею (`pointer-fine`): на телефоні картка мінялася б від дотику під час гортання,
// ніби її вибрали. Світла картка при наведенні чи фокусі заливається чорним з кружка-стрілки й стає як темна: кольори тексту,
// лінії й кружка змінюються разом із заливкою.
const tones: Record<
  PackageCardTone,
  { card: string; muted: string; footer: string; circle: string; fill: boolean }
> = {
  light: {
    card: "border-line bg-canvas text-ink pointer-fine:hover:border-ink pointer-fine:hover:text-canvas focus-visible:border-ink focus-visible:text-canvas",
    muted: "text-ink-muted pointer-fine:group-hover:text-line group-focus-visible:text-line",
    footer: "border-line pointer-fine:group-hover:border-ink-muted group-focus-visible:border-ink-muted",
    circle: "bg-accent text-canvas pointer-fine:group-hover:bg-canvas pointer-fine:group-hover:text-ink group-focus-visible:bg-canvas group-focus-visible:text-ink pointer-fine:group-active:bg-line",
    fill: true,
  },
  dark: {
    card: "border-accent bg-accent text-canvas",
    muted: "text-line",
    footer: "border-ink-muted",
    circle: "bg-canvas text-ink pointer-fine:group-active:bg-line",
    fill: false,
  },
};

/** Плавна зміна кольору разом із заливкою картки. */
const fade = "transition-colors duration-500 ease-soft";

/**
 * Картка пакета в блоці «Пакети»: номер і категорія, кружок зі стрілкою, велика назва,
 * для кого, факти через «/». Уся картка — одне посилання на форму запиту.
 * На комп'ютері (від `desk`) має пропорцію `aspect-cover`, вужче — висоту за вмістом.
 */
export function PackageCard({ number, category, title, description, facts, href, tone = "light", image, dots = false }: PackageCardProps) {
  const t = tones[tone];

  return (
    <a
      href={href}
      className={`group relative isolate flex flex-col justify-between gap-8 overflow-hidden rounded-card border p-6 transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent desk:aspect-cover desk:p-8 ${t.card}`}
    >
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="-z-10 object-cover transition-transform duration-600 motion-safe:pointer-fine:group-hover:scale-107 motion-safe:group-focus-visible:scale-107"
        />
      )}

      {dots && <DotField />}

      <div className="flex items-start justify-between gap-4">
        <p className="flex flex-col gap-2">
          <span className="text-label uppercase">{number} /</span>
          <span className={`text-caption uppercase ${fade} ${t.muted}`}>{category}</span>
        </p>
        <span aria-hidden="true" className="relative shrink-0">
          {/*
            Заливка світлої картки: чорний кружок під кнопкою-стрілкою розростається (у 30 разів)
            і заливає всю картку, як чорнило з кнопки. Картка обрізає його краєм (overflow-hidden).
            З вимкненими анімаціями заливка не росте, а проявляється.
          */}
          {t.fill && (
            <span className="absolute inset-0 -z-10 rounded-control bg-accent transition-transform duration-700 ease-soft motion-safe:pointer-fine:group-hover:scale-3000 motion-safe:group-focus-visible:scale-3000 motion-reduce:scale-3000 motion-reduce:opacity-0 motion-reduce:pointer-fine:group-hover:opacity-100 motion-reduce:group-focus-visible:opacity-100" />
          )}
          <span
            className={`flex size-14 items-center justify-center rounded-control transition duration-500 ease-spring motion-safe:pointer-fine:group-hover:scale-108 motion-safe:group-focus-visible:scale-108 motion-safe:pointer-fine:group-active:scale-95 ${t.circle}`}
          >
            <ArrowIcon className="size-6 -rotate-45 transition-transform duration-500 motion-safe:pointer-fine:group-hover:rotate-0 motion-safe:group-focus-visible:rotate-0" />
          </span>
        </span>
      </div>

      {/* Під назвою більший відступ (12 + 24px макета, ~27px на ширині 1440), ніж між описом і фактами. */}
      <div className="flex flex-col gap-3">
        <h3 className="mb-6 text-card whitespace-pre-line">{title}</h3>
        <p className={`text-body ${fade} ${t.muted}`}>{description}</p>
        <p className={`mt-3 flex items-center justify-between gap-2 border-t pt-3 phone:gap-4 text-caption uppercase ${fade} ${t.footer}`}>
          <span>
            {facts.map((fact, i) => (
              <span key={fact}>
                {i > 0 && (
                  <span aria-hidden="true" className={`px-2 ${fade} ${t.muted}`}>
                    /
                  </span>
                )}
                {/* Рядок фактів переноситься лише після «/», а не посеред факту. */}
                {i > 0 && <wbr />}
                {fact}
              </span>
            ))}
          </span>
          <ArrowIcon className="size-4 shrink-0" />
        </p>
      </div>
    </a>
  );
}
