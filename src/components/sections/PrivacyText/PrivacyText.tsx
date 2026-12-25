import { uk } from "@/i18n/dictionaries/uk";
import { RevealWords } from "../../Reveal/RevealWords";
import { sectionBand, sectionContainer, sectionContent, sectionGrid, sectionLabel, sectionLast } from "../layout";

export interface PrivacyTextItem {
  /** Заголовок розділу (h2). */
  title: string;
  /** Абзаци. */
  text: string[];
  /** Список під абзацами. */
  list?: string[];
  /** Посилання на політики сервісів: відкриваються в новій вкладці. */
  links?: { label: string; href: string }[];
}

export interface PrivacyTextProps {
  /** Розділи політики. */
  items?: PrivacyTextItem[];
  /** Пошта для запитів щодо даних: посиланням в останньому розділі. */
  email?: string;
  /** Примітка для скрінрідера, що посилання відкриється в новій вкладці. */
  newTab?: string;
}

const link =
  "text-ink underline underline-offset-4 transition-colors duration-200 hover:decoration-transparent active:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

/**
 * Секція `#privacy-text` сторінки політики: розділи один під одним, над кожним тонка лінія через усю ширину.
 * Заголовок (h2, `text-heading`) у колонках 1–3, текст (`text-body`, `ink-muted`) у колонках 4–6; вужче 1024px —
 * одне під одним. В останньому розділі — пошта посиланням. Рядки виходять по черзі (ScrollReveal).
 */
export function PrivacyText({
  items = uk.privacyPage.items,
  email = uk.footer.email,
  newTab = uk.footer.newTab,
}: PrivacyTextProps) {
  return (
    <section id="privacy-text" className={`${sectionContainer} ${sectionLast} text-ink`}>
      <div className={sectionGrid}>
        {items.map((item, i) => (
          <div key={item.title} data-reveal="line" className={`${sectionBand} pb-8 last:pb-0`}>
            <h2 className={`${sectionLabel} text-heading`}>
              <RevealWords text={item.title} />
            </h2>
            <div className={`${sectionContent} flex flex-col gap-4 text-body text-pretty text-ink-muted`}>
              {item.text.map((paragraph) => (
                <p key={paragraph} data-reveal="up">
                  {paragraph}
                </p>
              ))}
              {item.list && (
                <ul className="flex list-disc flex-col gap-2 pl-6">
                  {item.list.map((point) => (
                    <li key={point} data-reveal="up">
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              {item.links && (
                <ul className="flex flex-col gap-2">
                  {item.links.map(({ label, href }) => (
                    <li key={href} data-reveal="up">
                      <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex tap-target items-center ${link}`}>
                        {label}
                        <span className="sr-only"> {newTab}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {i === items.length - 1 && (
                <p data-reveal="up">
                  <a href={`mailto:${email}`} className={`inline-flex tap-target text-lead font-bold wrap-anywhere phone:text-heading ${link}`}>
                    {email.split("@")[0]}
                    <wbr />
                    {email.slice(email.indexOf("@"))}
                  </a>
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
