import Image from "next/image";
import type { CaseImage } from "@/content/caseContent";
import { uk } from "@/i18n/dictionaries/uk";
import { RevealWords } from "../../Reveal/RevealWords";
import { labelText, sectionBand, sectionContainer, sectionGap, sectionGrid } from "../layout";

export interface CaseOthersItem {
  /** Назва кейса. */
  title: string;
  /** Адреса кейса потрібною мовою. */
  href: string;
  /** Роль у проєкті. */
  role?: string;
  /** Рік. */
  year?: number;
  /** Обкладинка; без неї — порожня рамка `line`. */
  cover?: CaseImage | null;
  /** Опис обкладинки для скрінрідера. */
  coverAlt?: string;
}

export interface CaseOthersProps {
  /** Заголовок секції (h2). */
  title?: string;
  /** Інші кейси: один або два. */
  items: CaseOthersItem[];
}

/**
 * Секція `#case-others` сторінки кейса — «Інші роботи»: під тонкою лінією підпис і до двох карток
 * (обкладинка 4:3, назва, роль і рік). Від 1024px картки в колонках 1–3 і 4–6, вужче — одна під одною.
 * Уся картка веде на кейс; при наведенні обкладинка трохи наближається.
 */
export function CaseOthers({ title = uk.casePage.others, items }: CaseOthersProps) {
  if (items.length === 0) return null;

  return (
    <section id="case-others" aria-labelledby="case-others-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <div data-reveal="line" className={sectionBand}>
          <h2 id="case-others-title" className={`col-span-full ${labelText}`}>
            <RevealWords text={title} />
          </h2>
          <ul className="col-span-full grid grid-cols-subgrid gap-y-8">
            {items.map((item) => (
              <li key={item.href} className="group relative col-span-full flex flex-col gap-3 desk:col-span-3">
                {/* Фото розкривається знизу, а рамка трохи рухається за прокруткою (ScrollReveal). */}
                <div data-reveal="photo" data-parallax className="relative aspect-cover overflow-hidden rounded-card bg-line">
                  {item.cover && (
                    <Image
                      src={item.cover.src}
                      alt={item.coverAlt ?? ""}
                      fill
                      quality={95}
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-soft motion-safe:group-hover:scale-105 motion-safe:group-has-focus-visible:scale-105 motion-safe:group-active:scale-102"
                    />
                  )}
                </div>
                <h3 data-reveal="up" className="text-card wrap-break-word">
                  {/* Посилання розтягнуто на всю картку, а скрінрідер читає лише назву. */}
                  {/* Звичайне посилання, а не next/link: так перехід між сторінками всюди однаковий (globals.css). */}
                  <a
                    href={item.href}
                    className="transition-colors duration-200 group-active:text-ink-muted after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
                  >
                    {item.title}
                  </a>
                </h3>
                <p data-reveal="up" className="text-body text-ink-muted">{[item.role, item.year].filter(Boolean).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
