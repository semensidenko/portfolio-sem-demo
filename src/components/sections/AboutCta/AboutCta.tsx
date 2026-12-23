import { uk } from "@/i18n/dictionaries/uk";
import { Button } from "../../Button/Button";
import { RevealWords } from "../../Reveal/RevealWords";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGrid, sectionLabel, sectionLast } from "../layout";

export interface AboutCtaProps {
  /** Якір секції: на сторінці кейса — `case-cta`. */
  id?: string;
  /** Підпис з номером («05 / Контакти»), як підписи блоків головної. */
  label?: string;
  /** Коротке запитання (h2). */
  title?: string;
  /** Пояснення праворуч від запитання. */
  body?: string;
  /** Коли чекати відповіді: сірим після пояснення (той самий текст, що у формі). */
  replyTime?: string;
  /** Текст кнопки. */
  buttonLabel?: string;
  /** Куди веде кнопка: сторінка «Контакти» потрібною мовою (`/contact` або `/en/contact`). */
  href?: string;
}

/**
 * Секція `#about-cta` сторінки «Про мене» (і `#case-cta` сторінок кейсів) — остання на сторінці, у стилі головної, на спільній сітці:
 * тонка лінія через усю ширину, під нею підпис «05 / Контакти» і коротке запитання `text-poster` великими
 * літерами (від 1024px — колонки 1–3). Праворуч, з 4-ї колонки, — пояснення (`text-lead`, від 1024px `text-heading`) врівень із підписом
 * і Button на сторінку «Контакти» по нижньому краю запитання. Вужче — усе одне під одним.
 */
export function AboutCta({
  id = "about-cta",
  label = uk.aboutPage.cta.label,
  title = uk.aboutPage.cta.title,
  body = uk.aboutPage.cta.body,
  replyTime = uk.contact.replyTime,
  buttonLabel = uk.aboutPage.cta.button,
  href = "/contact",
}: AboutCtaProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${sectionContainer} ${sectionLast} text-ink`}>
      <div className={sectionGrid}>
        <div data-reveal="line" className={sectionBand}>
          <div className={`${sectionLabel} flex flex-col gap-8`}>
            <p data-reveal="up" className={labelText}>
              {label}
            </p>
            <h2 id={`${id}-title`} className="text-poster uppercase">
              <RevealWords text={title} />
            </h2>
          </div>
          <div className={`${sectionContent} grid grid-cols-subgrid content-between gap-y-8`}>
            <p data-reveal="up" className="col-span-full text-lead text-pretty desk:text-heading desk:font-medium">
              {body} <span className="block text-ink-muted">{replyTime}</span>
            </p>
            <div data-reveal="up" className="col-span-full">
              <Button href={href} size="lg">
                {buttonLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
