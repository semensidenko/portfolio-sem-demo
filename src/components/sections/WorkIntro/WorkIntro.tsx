import type { CSSProperties } from "react";
import { uk } from "@/i18n/dictionaries/uk";
import { sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface WorkIntroProps {
  /** Заголовок сторінки (h1). */
  title?: string;
  /** Короткий текст про роботи. */
  body?: string;
}

/** Затримка появи блоку (змінна --delay для `animate-rise`), як на першому екрані головної. */
const delay = (s: number) => ({ "--delay": `${s}s` }) as CSSProperties;

/**
 * Секція `#work-intro` сторінки «Роботи», на спільній сітці секцій: заголовок (h1, `text-section`,
 * великими літерами) у колонках 1–3, текст (`text-lead`) у колонках 4–6. Вужче 1024px — одне під одним.
 */
export function WorkIntro({ title = uk.workPage.title, body = uk.workPage.body }: WorkIntroProps) {
  return (
    <section id="work-intro" aria-labelledby="work-intro-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <h1
          id="work-intro-title"
          className={`${sectionLabel} text-section uppercase motion-safe:animate-rise`}
          style={delay(0.1)}
        >
          {title}
        </h1>
        <p className={`${sectionContent} text-lead motion-safe:animate-rise`} style={delay(0.22)}>
          {body}
        </p>
      </div>
    </section>
  );
}
