import { WORKS_HREF } from "@/content/cases";
import { ArrowIcon } from "@/components/icons/ArrowIcon";
import { uk } from "@/i18n/dictionaries/uk";
import { TextLink } from "../../TextLink/TextLink";
import { RevealWords } from "../../Reveal/RevealWords";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface AboutExperienceProps {
  /** Підпис з номером («02 / Досвід»), як підписи блоків головної. */
  label?: string;
  /** Заголовок секції для скрінрідерів (на екрані його роль грає підпис). */
  title?: string;
  /** Текст про досвід. */
  body?: string;
  /** Текст посилання на роботи. */
  linkLabel?: string;
  /** Куди веде посилання: Behance, нова вкладка. */
  linkHref?: string;
  /** Примітка для скрінрідера, що посилання відкриється в новій вкладці. */
  newTab?: string;
}

/**
 * Секція `#about-experience` сторінки «Про мене» у стилі головної, на спільній сітці секцій:
 * тонка лінія через усю ширину, під нею підпис «02 / Досвід» (`text-label`, як на головній; від 1024px —
 * колонки 1–3), текст (`text-body`, `ink-muted`) і TextLink на Behance (нова вкладка; від 1024px —
 * колонки 4–6, з того самого краю, що фото й біо першої секції). Заголовок h2 — для скрінрідерів,
 * як у блоці «Про мене» на головній.
 */
export function AboutExperience({
  label = uk.aboutPage.experience.label,
  title = uk.aboutPage.experience.title,
  body = uk.aboutPage.experience.body,
  linkLabel = uk.aboutPage.experience.link,
  linkHref = WORKS_HREF,
  newTab = uk.footer.newTab,
}: AboutExperienceProps) {
  return (
    <section
      id="about-experience"
      aria-labelledby="about-experience-title"
      className={`${sectionContainer} ${sectionGap} text-ink`}
    >
      <div className={sectionGrid}>
        <div data-reveal="line" className={sectionBand}>
          <p className={`${sectionLabel} ${labelText}`}>
            <RevealWords text={label} />
          </p>
          <h2 id="about-experience-title" className="sr-only">
            {title}
          </h2>
          <div className={`${sectionContent} flex flex-col items-start gap-6`}>
            <p data-reveal="up" className="text-body text-ink-muted">
              {body}
            </p>
            <TextLink href={linkHref} data-reveal="up" target="_blank" rel="noopener noreferrer">
              {/* Стрілка сайту навскіс, як у кружках: посилання веде на інший сайт. При наведенні випрямляється. */}
              <span className="inline-flex items-center gap-2">
                {linkLabel}
                <ArrowIcon className="size-4 shrink-0 -rotate-45 transition-transform duration-450 motion-reduce:transition-none group-hover:rotate-0 group-focus-visible:rotate-0" />
              </span>
              <span className="sr-only"> {newTab}</span>
            </TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
