import { uk } from "@/i18n/dictionaries/uk";
import { PageEnter } from "../../PageEnter/PageEnter";
import { RevealWords } from "../../Reveal/RevealWords";
import { labelText, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface PrivacyIntroProps {
  /** Підпис над заголовком: повна назва документа. */
  label?: string;
  /** Заголовок сторінки (h1), короткий: «Конфіденційності» великими літерами не вміщається на телефоні. */
  title?: string;
  /** Головне одним абзацом. */
  body?: string;
  /** Дата останньої зміни політики. */
  updated?: string;
}

/**
 * Секція `#privacy-intro` сторінки політики, на спільній сітці секцій: підпис і заголовок (h1, `text-section`,
 * великими літерами) у колонках 1–3, головне (`text-lead`) і дата зміни в колонках 4–6. Вужче 1024px — одне під
 * одним. Елементи виходять по черзі (PageEnter).
 */
export function PrivacyIntro({
  label = uk.privacyPage.label,
  title = uk.privacyPage.title,
  body = uk.privacyPage.intro,
  updated = uk.privacyPage.updated,
}: PrivacyIntroProps) {
  return (
    <PageEnter id="privacy-intro" aria-labelledby="privacy-intro-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <div className={`${sectionLabel} flex flex-col gap-4`}>
          <p data-enter="label" className={labelText}>
            {label}
          </p>
          <h1 id="privacy-intro-title" className="text-section uppercase">
            <RevealWords enter text={title} />
          </h1>
        </div>
        <div className={`${sectionContent} flex flex-col gap-4`}>
          <p data-enter="text" className="text-lead text-pretty">
            {body}
          </p>
          <p data-enter="text" className="text-body text-ink-muted">
            {updated}
          </p>
        </div>
      </div>
    </PageEnter>
  );
}
