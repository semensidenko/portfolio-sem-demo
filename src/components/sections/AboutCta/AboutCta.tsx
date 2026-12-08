import { uk } from "@/i18n/dictionaries/uk";
import { Button } from "../../Button/Button";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGrid, sectionLabel, sectionLast } from "../layout";

export interface AboutCtaProps {
  /** Підпис з номером («04 / Контакти»), як підписи блоків головної. */
  label?: string;
  /** Заклик (h2). */
  title?: string;
  /** Текст кнопки. */
  buttonLabel?: string;
  /** Куди веде кнопка: сторінка «Контакти» потрібною мовою (`/contact` або `/en/contact`). */
  href?: string;
}

/**
 * Секція `#about-cta` сторінки «Про мене» — остання на сторінці, у стилі головної, на спільній сітці:
 * тонка лінія через усю ширину, під нею підпис «04 / Контакти» і заклик як заголовки блоків головної
 * (`text-section`, великими літерами; від 1024px — колонки 1–3), праворуч Button на сторінку «Контакти»
 * (від 1024px — з 4-ї колонки, по нижньому краю заклику). Вужче — кнопка під закликом.
 */
export function AboutCta({
  label = uk.aboutPage.cta.label,
  title = uk.aboutPage.cta.title,
  buttonLabel = uk.aboutPage.cta.button,
  href = "/contact",
}: AboutCtaProps) {
  return (
    <section id="about-cta" aria-labelledby="about-cta-title" className={`${sectionContainer} ${sectionLast} text-ink`}>
      <div className={sectionGrid}>
        <div className={sectionBand}>
          <div className={`${sectionLabel} flex flex-col gap-8`}>
            <p className={labelText}>{label}</p>
            <h2 id="about-cta-title" className="text-section uppercase">
              {title}
            </h2>
          </div>
          <div className={`${sectionContent} desk:self-end`}>
            <Button href={href} size="lg">
              {buttonLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
