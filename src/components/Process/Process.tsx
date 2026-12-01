import { uk } from "@/i18n/dictionaries/uk";
import { ProcessMatter } from "./ProcessMatter";

export interface ProcessProps {
  /** Підпис над заголовком: номер і назва розділу. */
  label?: string;
  /** Заголовок розділу (великими літерами робить компонент). */
  title?: string;
  /** Текст під заголовком. */
  body?: string;
  /** Кроки роботи по порядку. */
  steps?: string[];
}

/**
 * Блок «Процес» на головній (`#process`), чорний (`bg-accent`, текст `canvas`, другорядний —
 * `line`: `ink-muted` на чорному не читається). Ліворуч підпис, заголовок і текст, праворуч на
 * лінії каруселі кейсів — п'ять кроків уздовж вертикальної лінії, якою за прокруткою тече
 * «матерія» з пилу (ProcessMatter). Від `desk` (1100px) — сітка першого екрана, вужче — одне під одним.
 */
export function Process({
  label = uk.process.label,
  title = uk.process.title,
  body = uk.process.body,
  steps = uk.process.steps,
}: ProcessProps) {
  return (
    <section id="process" aria-labelledby="process-title" className="scroll-mt-header bg-accent py-section text-canvas">
      {/* Бічні поля як у першого екрана: 16px, від 1100px 30px старого макета. */}
      <div className="mx-auto grid max-w-page gap-8 px-4 desk:grid-cols-hero desk:gap-x-0 desk:px-7.5">
        <div className="flex flex-col gap-4 desk:col-span-5 desk:col-start-1">
          <p className="text-label text-line uppercase">{label}</p>
          <h2 id="process-title" className="text-section text-canvas uppercase">
            {title}
          </h2>
          <p className="text-body text-line">{body}</p>
        </div>
        <div className="desk:col-start-7">
          <ProcessMatter steps={steps} />
        </div>
      </div>
    </section>
  );
}
