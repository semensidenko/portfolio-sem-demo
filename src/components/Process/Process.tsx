import { uk } from "@/i18n/dictionaries/uk";
import { RevealWords } from "../Reveal/RevealWords";
import { ProcessMatter } from "./ProcessMatter";
import { ProcessStages } from "./ProcessStages";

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
 * «матерія» з пилу (ProcessMatter); кроки — кнопки, що ведуть до свого етапу. Від `desk` (1024px) —
 * сітка першого екрана, блок заввишки з екран і закріплений: прокрутка по черзі вмикає кроки, а
 * ліворуч великі номери «барабаном» і об'ємна фігура з пилу для кожного кроку (ProcessStages).
 * Вужче 1024px блок теж закріплений (`pin-phone`): згори текст, посередині фігура з пилу, знизу кроки
 * стрічкою. На телефоні боком і з вимкненими анімаціями — звичайний список, одне під одним.
 */
export function Process({
  label = uk.process.label,
  title = uk.process.title,
  body = uk.process.body,
  steps = uk.process.steps,
}: ProcessProps) {
  return (
    // Від desk блок закріплений: доріжка вища за екран, блок стоїть під шапкою (`sticky`),
    // а прокрутка доріжки по черзі вмикає кроки. З вимкненими анімаціями — звичайний блок.
    <div data-process-track className="bg-accent pin-phone:h-pin-track-phone desk:motion-safe:h-pin-track">
      <section
        id="process"
        aria-labelledby="process-title"
        className="relative isolate scroll-mt-header bg-accent py-section text-canvas pin-phone:sticky pin-phone:top-header pin-phone:h-screen-fit pin-phone:overflow-x-clip pin-phone:py-8 desk:h-screen-fit desk:py-8 desk:motion-safe:sticky desk:motion-safe:top-header"
      >
        <ProcessStages className="hidden pin-phone:block desk:motion-safe:block" />
        {/* Бічні поля як у першого екрана: 16px, від 1024px 30px старого макета. */}
        <div className="mx-auto grid max-w-page gap-8 px-4 pin-phone:flex pin-phone:h-full pin-phone:flex-col pin-phone:justify-between desk:h-full desk:grid-cols-hero desk:gap-x-0 desk:px-7.5">
          <div className="flex flex-col gap-4 desk:col-span-5 desk:col-start-1">
            <p data-reveal="up" className="text-label text-line uppercase">
              {label}
            </p>
            <h2 id="process-title" className="text-section text-canvas uppercase">
              <RevealWords text={title} />
            </h2>
            {/* Телефон: лише для скрінрідера — місце віддано фігурі. */}
            <p data-reveal="up" className="text-body text-line pin-phone:sr-only">
              {body}
            </p>
          </div>
          <div data-process-steps className="pin-phone:h-1/4 pin-phone:min-h-36 desk:col-start-7 desk:h-full">
            <ProcessMatter steps={steps} />
          </div>
        </div>
      </section>
    </div>
  );
}
