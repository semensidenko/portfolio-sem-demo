import { uk } from "@/i18n/dictionaries/uk";
import { RevealWords } from "../../Reveal/RevealWords";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface AboutToolsProps {
  /** Підпис з номером («04 / Інструменти»), як підписи блоків головної. */
  label?: string;
  /** Заголовок секції для скрінрідерів (на екрані його роль грає підпис). */
  title?: string;
  /** Назви інструментів, кожна окремим рядком. */
  items?: string[];
}

/**
 * Секція `#about-tools` сторінки «Про мене» у стилі сусідньої «Як я працюю», на спільній сітці секцій:
 * тонка лінія через усю ширину, під нею підпис «04 / Інструменти» (від 1024px — колонки 1–3) і назви
 * інструментів рядками (`text-heading`; від 1024px — колонки 4–6), між рядками лінія `ink`.
 * Над першим рядком своєї лінії немає: там уже лінія секції.
 */
export function AboutTools({
  label = uk.aboutPage.tools.label,
  title = uk.aboutPage.tools.title,
  items = uk.aboutPage.tools.items,
}: AboutToolsProps) {
  return (
    <section id="about-tools" aria-labelledby="about-tools-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <div data-reveal="line" className={sectionBand}>
          <p className={`${sectionLabel} ${labelText}`}>
            <RevealWords text={label} />
          </p>
          <h2 id="about-tools-title" className="sr-only">
            {title}
          </h2>
          <ul className={sectionContent}>
            {items.map((item) => (
              // Рядки виходять по черзі, лінія над кожним малюється зліва направо (ScrollReveal).
              <li
                key={item}
                data-reveal="line"
                className="border-t border-ink pt-3 pb-8 first:border-t-0 first:pt-0 last:pb-0"
              >
                <p className="text-heading text-ink">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
