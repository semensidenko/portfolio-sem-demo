import Image from "next/image";
import type { CaseImage } from "@/content/caseContent";
import { uk } from "@/i18n/dictionaries/uk";
import { ArrowIcon } from "../../icons/ArrowIcon";
import { RevealWords } from "../../Reveal/RevealWords";
import { TagList } from "../TagList";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface WorkListItem {
  /** Назва кейса. */
  title: string;
  /** Адреса сторінки кейса потрібною мовою. */
  href: string;
  /** Формат роботи («Лендінг»). */
  format?: string;
  /** Роль у проєкті («UI/UX-дизайнер»). */
  role?: string;
  /** Рік проєкту. */
  year?: number;
  /** Теги. */
  tags?: string[];
  /** Короткий опис. */
  summary?: string;
  /** Обкладинка; без неї — порожня рамка `line`. */
  cover?: CaseImage | null;
  /** Опис обкладинки для скрінрідера. */
  coverAlt?: string;
}

export interface WorkListProps {
  /** Назва списку для скрінрідера (h2). */
  title?: string;
  /** Кейси в порядку показу. */
  items: WorkListItem[];
}

/**
 * Секція `#work-list` сторінки «Роботи»: кейси рядками на спільній сітці секцій. Кожен рядок — під тонкою
 * лінією: номер і формат, велика назва, роль, рік, опис і теги — у колонках 1–3, обкладинка 4:3 — у колонках 4–6.
 * Увесь рядок веде на сторінку кейса; при наведенні кружок зі стрілкою заливається чорним, а обкладинка
 * трохи наближається. Вужче 1024px — одне під одним.
 */
export function WorkList({ title = uk.workPage.listTitle, items }: WorkListProps) {
  if (items.length === 0) return null;

  return (
    <section id="work-list" aria-labelledby="work-list-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <h2 id="work-list-title" className="sr-only">
        {title}
      </h2>
      <ul className={sectionGrid}>
        {items.map((item, i) => (
          // Картки виходять одна за одною: лінія малюється, назва по словах, фото розкривається (ScrollReveal).
          <li key={item.href} data-reveal="line" data-reveal-card="" className={`${sectionBand} group relative`}>
            <div className={`${sectionLabel} flex min-w-0 flex-col justify-between gap-8`}>
              <div className="flex flex-col gap-8">
                <p data-reveal="up" className={labelText}>
                  {String(i + 1).padStart(2, "0")}
                  {item.format && ` / ${item.format}`}
                </p>
                <h3 className="text-section wrap-break-word uppercase">
                  {/* Посилання розтягнуто на весь рядок, а скрінрідер читає лише назву. */}
                  {/* Звичайне посилання, а не next/link: так перехід між сторінками всюди однаковий (globals.css). */}
                  <a
                    href={item.href}
                    className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
                  >
                    <RevealWords text={item.title} />
                  </a>
                </h3>
              </div>
              <div className="flex items-end justify-between gap-6">
                <div className="flex min-w-0 flex-col gap-3">
                  <p data-reveal="up" className="text-heading">
                    {[item.role, item.year].filter(Boolean).join(" · ")}
                  </p>
                  {item.summary && (
                    <p data-reveal="up" className="text-body text-ink-muted">
                      {item.summary}
                    </p>
                  )}
                  {item.tags && item.tags.length > 0 && (
                    <div data-reveal="up">
                      <TagList tags={item.tags} />
                    </div>
                  )}
                </div>
                <span data-reveal="up" className="flex size-cta shrink-0 items-center justify-center rounded-control border border-ink-muted transition duration-200 group-hover:bg-accent group-hover:text-canvas group-has-focus-visible:bg-accent group-has-focus-visible:text-canvas group-active:bg-ink-muted group-active:text-canvas">
                  <ArrowIcon className="size-6 -rotate-45" />
                </span>
              </div>
            </div>
            {/* Фото розкривається знизу (перше, що на першому екрані, — згори вниз), а рамка трохи рухається за прокруткою (ScrollReveal). */}
            <div
              data-reveal="photo"
              data-reveal-from={i === 0 ? "top" : undefined}
              data-parallax
              className={`${sectionContent} relative aspect-cover overflow-hidden rounded-card bg-line`}>
              {item.cover && (
                <Image
                  src={item.cover.src}
                  alt={item.coverAlt ?? ""}
                  fill
                  quality={95}
                  preload={i === 0}
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-soft motion-safe:group-hover:scale-105 motion-safe:group-has-focus-visible:scale-105 motion-safe:group-active:scale-102"
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
