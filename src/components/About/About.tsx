import { uk } from "@/i18n/dictionaries/uk";
import { TypedPhrase } from "./TypedPhrase";

export interface AboutFact {
  label: string;
  value: string;
}

export interface AboutProps {
  /** Підпис над фразою: номер і назва розділу. */
  label?: string;
  /** Заголовок розділу для скрінрідерів (на екрані його роль грає підпис). */
  title?: string;
  /** Велика фраза-позиціонування, що друкується по літері. */
  phrase?: string;
  /** Факти під фразою: підпис і значення. */
  facts?: AboutFact[];
}

/**
 * Блок «Про мене» на головній (`#about`): підпис, велика фраза-позиціонування, що друкується
 * з блимаючим курсором, коли блок з'являється на екрані (TypedPhrase, як «design.» на першому
 * екрані), і чотири факти з лінією над кожним. Від `desk` (1100px) факти в чотири колонки, вужче —
 * у дві на телефоні й одне під одним на найвужчому.
 */
export function About({
  label = uk.about.label,
  title = uk.about.title,
  phrase = uk.about.phrase,
  facts = uk.about.facts,
}: AboutProps) {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-header py-section text-ink">
      {/* Бічні поля як у першого екрана: 16px, від 1100px 30px старого макета. */}
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 desk:px-7.5">
        <p className="text-label text-ink-muted uppercase">{label}</p>
        <h2 id="about-title" className="sr-only">
          {title}
        </h2>
        <TypedPhrase text={phrase} className="text-section" />
        {/* mt-8 + gap-8 = 64px: між фразою й фактами вдвічі більше, ніж між підписом і фразою. */}
        <dl className="mt-8 grid gap-6 phone:grid-cols-2 desk:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-2 border-t border-ink pt-3">
              <dt className="text-body text-ink-muted">{fact.label}</dt>
              <dd className="text-heading text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
