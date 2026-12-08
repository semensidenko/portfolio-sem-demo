import Image from "next/image";
import { works as defaultWorks } from "@/content/cases";
import type { WorkItem } from "@/content/cases";
import { WorksWave } from "./WorksWave";

export interface WorksProps {
  /** Підпис над заголовком: номер і назва розділу. */
  label?: string;
  /** Заголовок розділу (великими літерами робить компонент). */
  title?: string;
  /** Текст праворуч від заголовка. */
  body?: string;
  /** Кейси: назва, формат, сфера, картинка й її опис. На сайті — `getWorks(dict)` з `src/content/cases.ts`. */
  items?: WorkItem[];
}

/**
 * Блок «Роботи» на головній (`#works`), чорний (`bg-accent`, текст `canvas`, другорядний — `line`:
 * `ink-muted` на чорному не читається): підпис, заголовок і текст, як у «Пакетах», а під ними
 * анімація «хвиля назв» (WorksWave): сцена прилипає, назви й формати пливуть назустріч, у центрі
 * картинка поточного кейса. Список кейсів під анімацією — справжній: його читають скрінрідери,
 * а з вимкненими анімаціями він показується замість хвилі (картки в ряд від `desk`).
 */
export function Works({
  label = "01 / Роботи",
  title = "Роботи",
  body = "Три проєкти для різних сфер: нерухомість, авто, креативна студія.",
  items = defaultWorks,
}: WorksProps) {
  return (
    <section id="works" aria-labelledby="works-title" className="scroll-mt-header bg-accent pt-section text-canvas">
      {/* Бічні поля як у першого екрана: 16px, від 1024px 30px старого макета. */}
      <div className="mx-auto max-w-page px-4 desk:px-7.5">
        {/* Сітка першого екрана: текст праворуч на лінії каруселі кейсів. */}
        <div className="grid gap-6 desk:grid-cols-hero desk:items-end desk:gap-x-0">
          <div className="flex flex-col gap-4 desk:col-span-5 desk:col-start-1">
            <p className="text-label text-line uppercase">{label}</p>
            <h2 id="works-title" className="text-section text-canvas uppercase">
              {title}
            </h2>
          </div>
          <p className="text-body text-line desk:col-start-7">{body}</p>
        </div>

        {/* Список кейсів: для скрінрідерів завжди, на екрані — лише з вимкненими анімаціями. */}
        <ul className="sr-only motion-reduce:not-sr-only motion-reduce:mt-8 motion-reduce:grid motion-reduce:gap-8 desk:motion-reduce:grid-cols-3">
          {items.map((item) => (
            <li key={item.title} className="flex flex-col gap-3">
              <div className="relative aspect-cover overflow-hidden">
                <Image src={item.image} alt={item.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
              </div>
              <h3 className="text-heading text-canvas">{item.title}</h3>
              <p className="text-caption text-line uppercase">
                {item.format} · {item.sphere}
              </p>
              <p className="text-body text-canvas">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>

      <WorksWave items={items} />
    </section>
  );
}
