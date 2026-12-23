import Image from "next/image";
import type { CaseImage } from "@/content/caseContent";
import { uk } from "@/i18n/dictionaries/uk";
import { PageEnter } from "../../PageEnter/PageEnter";
import { RevealWords } from "../../Reveal/RevealWords";
import { TagList } from "../TagList";
import { labelText, sectionBand, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface CaseIntroProps {
  /** Назва кейса (h1). */
  title: string;
  /** Роль у проєкті («UI/UX-дизайнер»). Порожня — не показується. */
  role?: string;
  /** Рік проєкту. */
  year?: number;
  /** Теги. */
  tags?: string[];
  /** Формат роботи («Лендінг»). Порожній — не показується. */
  format?: string;
  /** Сфера клієнта («Нерухомість»). Порожня — не показується. */
  sphere?: string;
  /** Короткий опис під обкладинкою. Порожній — смуги з описом немає. */
  summary?: string;
  /** Обкладинка. Без неї на її місці порожньо. */
  cover?: CaseImage | null;
  /** Опис обкладинки для скрінрідера. */
  coverAlt?: string;
  /** Підписи фактів і смуги з описом. */
  labels?: { summary: string; role: string; year: string; format: string; sphere: string; tags: string };
}

/**
 * Секція `#case-intro` сторінки кейса, на спільній сітці секцій: назва (h1, `text-section`, великими
 * літерами), під нею роль, рік, формат, сфера й теги — у колонках 1–3, обкладинка у своїх пропорціях — у колонках 4–6,
 * з краю першого пункту меню. Нижче під тонкою лінією підпис і короткий опис (`text-lead`).
 * Вужче 1024px — одне під одним. Вихід (PageEnter): назва по словах, факти знизу, обкладинка згори вниз.
 * Обкладинка трохи рухається за прокруткою, лінія над описом малюється зліва направо (ScrollReveal).
 */
export function CaseIntro({
  title,
  role,
  year,
  tags = [],
  format,
  sphere,
  summary,
  cover,
  coverAlt = "",
  labels = uk.casePage.labels,
}: CaseIntroProps) {
  const facts = [
    { label: labels.role, value: role },
    { label: labels.year, value: year },
    { label: labels.format, value: format },
    { label: labels.sphere, value: sphere },
  ].filter((fact) => fact.value);

  return (
    <PageEnter id="case-intro" aria-labelledby="case-intro-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <div className={`${sectionLabel} flex flex-col justify-between gap-8`}>
          <h1 id="case-intro-title" className="text-section wrap-break-word uppercase">
            <RevealWords enter text={title} />
          </h1>
          {/* До 480px факти одне під одним: довге значення («Багатосторінковий сайт») не вміщується в пів ширини телефона. */}
          {facts.length + tags.length > 0 && (
            <dl data-enter="text" className="grid grid-cols-1 gap-x-6 gap-y-4 phone:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label} className="flex min-w-0 flex-col gap-2">
                  <dt className={labelText}>{fact.label}</dt>
                  <dd className="text-heading wrap-break-word">{fact.value}</dd>
                </div>
              ))}
              {tags.length > 0 && (
                <div className="col-span-full flex flex-col gap-2">
                  <dt className={labelText}>{labels.tags}</dt>
                  <dd>
                    <TagList tags={tags} />
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
        {cover && (
          // Дві рамки: зовнішня трохи рухається за прокруткою (ScrollReveal), внутрішня розкривається згори вниз (PageEnter).
          <div data-parallax className={sectionContent}>
            <div data-enter="photo" className="overflow-hidden rounded-card bg-line">
              <Image
                src={cover.src}
                width={cover.width}
                height={cover.height}
                alt={coverAlt}
                preload
                quality={95}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="block h-auto w-full"
              />
            </div>
          </div>
        )}
        {summary && (
          <div data-reveal="line" className={sectionBand}>
            <p className={`${sectionLabel} ${labelText}`}>
              <RevealWords text={labels.summary} />
            </p>
            <p className={`${sectionContent} text-lead whitespace-pre-line`}>{summary}</p>
          </div>
        )}
      </div>
    </PageEnter>
  );
}
