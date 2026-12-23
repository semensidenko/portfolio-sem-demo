import { uk } from "@/i18n/dictionaries/uk";
import { RevealWords } from "../../Reveal/RevealWords";
import { labelText, sectionBand, sectionContainer, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface AboutApproachItem {
  /** Коротка теза (`text-heading`, як значення фактів на головній). */
  title: string;
  /** Пояснення до тези (`text-body`, `ink-muted`). */
  text: string;
}

export interface AboutApproachProps {
  /** Підпис з номером («03 / Як я працюю»), як підписи блоків головної. */
  label?: string;
  /** Заголовок секції для скрінрідерів (на екрані його роль грає підпис). */
  title?: string;
  /** Принципи роботи. */
  items?: AboutApproachItem[];
}

/**
 * Секція `#about-approach` сторінки «Про мене» у стилі головної, на спільній сітці секцій:
 * тонка лінія через усю ширину, під нею підпис «03 / Як я працюю» (від 1024px — колонки 1–3)
 * і принципи рядками, які читаються згори вниз, як факти блоку «Про мене» на головній: між рядками лінія
 * `ink`, теза `text-heading`, пояснення `text-body` `ink-muted`. Рядок стоїть на колонках тієї самої сітки
 * (`grid-cols-subgrid`): від 1024px теза в колонці 4, пояснення в 5–6; від 481px — навпіл; вужче — пояснення
 * під тезою. Над першим рядком своєї лінії немає: там уже лінія секції.
 */
export function AboutApproach({
  label = uk.aboutPage.approach.label,
  title = uk.aboutPage.approach.title,
  items = uk.aboutPage.approach.items,
}: AboutApproachProps) {
  return (
    <section id="about-approach" aria-labelledby="about-approach-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <div data-reveal="line" className={sectionBand}>
          <p className={`${sectionLabel} ${labelText}`}>
            <RevealWords text={label} />
          </p>
          <h2 id="about-approach-title" className="sr-only">
            {title}
          </h2>
          <ul className="col-span-full grid grid-cols-subgrid desk:col-span-3 desk:col-start-4">
            {items.map((item) => (
              // Рядки виходять по черзі, лінія над кожним малюється зліва направо (ScrollReveal).
              <li
                key={item.title}
                data-reveal="line"
                className="col-span-full grid grid-cols-subgrid gap-y-2 border-t border-ink pt-3 pb-8 first:border-t-0 first:pt-0 last:pb-0"
              >
                <p className="col-span-2 text-heading text-ink desk:col-span-1">{item.title}</p>
                <p className="col-span-2 text-body text-pretty text-ink-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
