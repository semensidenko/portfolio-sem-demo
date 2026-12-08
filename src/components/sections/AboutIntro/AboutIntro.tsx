import { Fragment } from "react";
import Image from "next/image";
import type { StaticImageData } from "next/image";
import portraitImage from "@/assets/portrait.png";
import { uk } from "@/i18n/dictionaries/uk";
import { labelText, sectionBand, sectionContainer, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface AboutIntroProps {
  /** Заголовок сторінки (h1). */
  title?: string;
  /** Ролі вгорі праворуч. */
  roles?: string[];
  /** Підпис з номером ліворуч під лінією («01 / Про мене»). */
  label?: string;
  /** Біо від першої особи: дві частини, кожна — своя колонка. Слова між `**` — основні тези, темніші (`ink`). */
  bio?: string[];
  /** Фото. За замовчуванням — той самий портрет, що на першому екрані головної. */
  photo?: StaticImageData;
  /** Опис фото для скрінрідера. */
  photoAlt?: string;
}

/**
 * Секція `#about-intro` сторінки «Про мене»: композиція за референсом у стилі головної —
 * заголовок як заголовки блоків головної (`text-section`, великими літерами), підписи й ролі як
 * підписи блоків (`text-label`, `ink-muted`), текст `text-body` `ink-muted` з основними тезами кольором `ink`, фото як на першому екрані.
 * Спільна сітка секцій (`sectionGrid`). Від 1024px (6 колонок): заголовок у колонках 1–3 (не далі за фото),
 * ролі з 5-ї; нижче з повітрям фото в 4-й колонці; під тонкою лінією підпис у колонках 1–3,
 * біо в 4-й і 5-й. Від 481px (4 колонки): заголовок у колонках 1–2, фото в 3-й, біо двома колонками по дві.
 * До 480px (2 колонки): фото в правій, біо одне під одним.
 */
/** Текст, де основні тези між `**` виділено кольором `ink` (решта — `ink-muted`). */
function Theses({ text }: { text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-medium text-ink">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function AboutIntro({
  title = uk.aboutPage.title,
  roles = uk.aboutPage.roles,
  label = uk.aboutPage.label,
  bio = uk.aboutPage.bio,
  photo = portraitImage,
  photoAlt = uk.aboutPage.photoAlt,
}: AboutIntroProps) {
  return (
    <section id="about-intro" aria-labelledby="about-intro-title" className={`${sectionContainer} ${sectionGap} text-ink`}>
      <div className={sectionGrid}>
        <h1 id="about-intro-title" className={`${sectionLabel} text-section uppercase phone:col-span-2`}>
          {title}
        </h1>
        {/* Ролі — по колонках сітки: кожна починається з краю своєї колонки (від desk — 5-та й 6-та). */}
        <ul className="col-span-full grid grid-cols-subgrid gap-y-2 desk:col-span-2 desk:col-start-5">
          {roles.map((role) => (
            <li key={role} className={labelText}>
              {role}
            </li>
          ))}
        </ul>

        {/* Фото як на першому екрані головної (TiltPortrait), але без нахилу: сіра рамка `bg-line`,
            пропорція портрета й те саме кадрування — фото збільшене й зсунуте ліворуч і трохи вниз. */}
        <figure className="relative col-start-2 aspect-portrait overflow-hidden rounded-card bg-line phone:col-start-3 desk:col-start-4 desk:mt-section">
          <Image
            src={photo}
            alt={photoAlt}
            sizes="(min-width: 1024px) 20vw, (min-width: 481px) 35vw, 70vw"
            className="absolute top-1/30 -left-2/9 h-auto w-11/8 max-w-none"
          />
        </figure>

        <div className={sectionBand}>
          <p className={`${sectionLabel} ${labelText}`}>{label}</p>
          {bio.map((part, i) => (
            <p
              key={part}
              className={`col-span-2 text-body text-ink-muted desk:col-span-1 ${i === 0 ? "desk:col-start-4" : "desk:col-start-5"}`}
            >
              <Theses text={part} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
