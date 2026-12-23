import { uk } from "@/i18n/dictionaries/uk";
import { Button } from "../../Button/Button";
import { PageEnter } from "../../PageEnter/PageEnter";
import { RevealWords } from "../../Reveal/RevealWords";
import { TextLink } from "../../TextLink/TextLink";
import { labelText, sectionContainer, sectionContent, sectionGrid, sectionLabel } from "../layout";
import { NotFoundScene } from "./NotFoundScene";

export interface NotFoundIntroProps {
  /** Підпис над заголовком. */
  label?: string;
  /** Заголовок сторінки (h1). */
  title?: string;
  /** Що сталося й що робити далі. */
  body?: string;
  /** Текст кнопки на головну. */
  homeLabel?: string;
  /** Адреса головної потрібною мовою. */
  homeHref?: string;
  /** Текст посилання на роботи. */
  worksLabel?: string;
  /** Адреса сторінки «Роботи» потрібною мовою. */
  worksHref?: string;
}

/**
 * Єдина секція сторінки 404 (`#not-found`), на спільній сітці секцій: у колонках 1–3 підпис і заголовок, під ними
 * текст, кнопка на головну й посилання на роботи; у колонках 4–6 — об'ємне «404» з пилу, крізь яке літає
 * літак (NotFoundScene). Від 1024px блок заввишки з екран під шапкою; вужче — одне під одним.
 */
export function NotFoundIntro({
  label = uk.notFound.label,
  title = uk.notFound.title,
  body = uk.notFound.body,
  homeLabel = uk.notFound.home,
  homeHref = "/",
  worksLabel = uk.notFound.works,
  worksHref = "/work",
}: NotFoundIntroProps) {
  return (
    // Обгортка на всю ширину: полотно сцени більше за колонку, щоб літак не обрізався краєм вмісту.
    <PageEnter id="not-found" aria-labelledby="not-found-title" className="relative overflow-hidden text-ink desk:h-screen-fit">
      <div className={`${sectionContainer} h-full py-8`}>
        <div className={`${sectionGrid} h-full`}>
          <div className={`${sectionLabel} relative z-10 flex flex-col justify-between gap-8`}>
            <div className="flex flex-col gap-6">
              <p data-enter="label" className={labelText}>
                {label}
              </p>
              <h1 id="not-found-title" className="text-section uppercase">
                <RevealWords enter text={title} />
              </h1>
            </div>
            <div className="flex flex-col items-start gap-8">
              <p data-enter="text" className="text-lead">
                {body}
              </p>
              <div data-enter="action" className="flex flex-wrap items-center gap-x-8 gap-y-6">
                <Button href={homeHref} size="lg">
                  {homeLabel}
                </Button>
                {/* pt-2 врівноважує відступ під лінію посилання: текст на одній лінії з кнопкою. */}
                <TextLink href={worksHref} className="pt-2">
                  {worksLabel}
                </TextLink>
              </div>
            </div>
          </div>
          <NotFoundScene className={`${sectionContent} aspect-cover desk:aspect-auto`} />
        </div>
      </div>
    </PageEnter>
  );
}
