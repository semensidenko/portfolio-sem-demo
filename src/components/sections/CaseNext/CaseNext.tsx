import Link from "next/link";
import { uk } from "@/i18n/dictionaries/uk";
import { ArrowIcon } from "../../icons/ArrowIcon";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface CaseNextProps {
  /** Підпис («Наступний кейс»). */
  label?: string;
  /** Назва наступного кейса. */
  title: string;
  /** Адреса наступного кейса потрібною мовою. */
  href: string;
}

/**
 * Секція `#case-next` сторінки кейса: під тонкою лінією підпис (від 1024px — колонки 1–3) і велика
 * назва наступного кейса зі стрілкою (`text-section`, колонки 4–6). Уся назва — посилання,
 * при наведенні стрілка зсувається праворуч.
 */
export function CaseNext({ label = uk.casePage.next, title, href }: CaseNextProps) {
  return (
    <section id="case-next" aria-labelledby="case-next-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <div className={sectionBand}>
          <h2 id="case-next-title" className={`${sectionLabel} ${labelText}`}>
            {label}
          </h2>
          <Link
            href={href}
            className={`${sectionContent} group flex items-center justify-between gap-6 text-section uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent`}
          >
            <span className="min-w-0 wrap-break-word">{title}</span>
            <ArrowIcon className="size-8 shrink-0 transition-transform duration-450 ease-soft group-hover:translate-x-2 motion-reduce:transition-none" />
          </Link>
        </div>
      </div>
    </section>
  );
}
