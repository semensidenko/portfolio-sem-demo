import { uk } from "@/i18n/dictionaries/uk";
import { PageEnter } from "../../PageEnter/PageEnter";
import { RevealWords } from "../../Reveal/RevealWords";
import { sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface WorkIntroProps {
  /** Заголовок сторінки (h1). */
  title?: string;
  /** Короткий текст про роботи. */
  body?: string;
}

/**
 * Секція `#work-intro` сторінки «Роботи», на спільній сітці секцій: заголовок (h1, `text-section`,
 * великими літерами) у колонках 1–3, текст (`text-lead`) у колонках 4–6. Вужче 1024px — одне під одним.
 * Заголовок з'являється по словах, текст піднімається знизу (PageEnter).
 */
export function WorkIntro({ title = uk.workPage.title, body = uk.workPage.body }: WorkIntroProps) {
  return (
    <PageEnter id="work-intro" aria-labelledby="work-intro-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <h1
          id="work-intro-title"
          className={`${sectionLabel} text-section uppercase`}
        >
          <RevealWords enter text={title} />
        </h1>
        <p data-enter="text" className={`${sectionContent} text-lead`}>
          {body}
        </p>
      </div>
    </PageEnter>
  );
}
