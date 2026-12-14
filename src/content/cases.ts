import type { StaticImageData } from "next/image";
import type { CaseCardProps } from "@/components/CaseCard/CaseCard";
import aethraOne from "@/assets/cases/aethra-one.webp";
import fwd from "@/assets/cases/fwd.webp";
import nordicFrame from "@/assets/cases/nordic-frame.webp";
import { uk } from "@/i18n/dictionaries/uk";
import type { Dictionary } from "@/i18n/dictionaries/uk";

/** Кейси: назва, картинка й адреса сторінки в Keystatic (`slug`) тут, формат, сфера й опис картинки — у словнику мови. */
const cases = {
  // Анімація першого екрана кейса — 60 кадрів WebP 640×348 (~740 КБ), гортаються прокруткою в «Роботах».
  fwd: { slug: "fwd-website", title: "FWD", image: fwd, sequence: { path: "/works/fwd/", count: 60 } },
  aethraOne: { slug: "aethra-one-website", title: "AETHRA ONE", image: aethraOne },
  nordicFrame: { slug: "nordic-frame-landing", title: "Nordic Frame", image: nordicFrame },
} as const;

type CaseKey = keyof typeof cases;

/**
 * Behance, де лежать роботи (нова вкладка): посилання на сторінці «Про мене» і запасна адреса картки
 * каруселі, якщо кейса немає в Keystatic чи він чернетка.
 */
export const WORKS_HREF = "https://www.behance.net/semensidenko";

/** Кейси першого екрана (порядок каруселі). */
const heroOrder: CaseKey[] = ["fwd", "aethraOne", "nordicFrame"];

/**
 * Кейси для каруселі потрібною мовою. `caseHref` дає адресу сторінки кейса за `slug`;
 * без неї (Storybook) чи без адреси картка веде на Behance.
 */
export const getHeroCases = (dict: Dictionary, caseHref?: (slug: string) => string | undefined): CaseCardProps[] =>
  heroOrder.map((key) => ({
    title: cases[key].title,
    image: cases[key].image,
    href: caseHref?.(cases[key].slug) ?? WORKS_HREF,
    newTab: dict.footer.newTab,
    format: dict.cases[key].format,
    alt: dict.cases[key].alt,
  }));

/** Українські кейси: значення за замовчуванням для Hero й історій Storybook. */
export const heroCases = getHeroCases(uk);

/** Кейс у блоці «Роботи». */
export interface WorkItem {
  title: string;
  format: string;
  sphere: string;
  /** Що це за проєкт і що в ньому зроблено (з плану сайту). */
  description: string;
  image: StaticImageData;
  alt: string;
  /** Кадри анімації кейса в `public` (`<path>00.webp`…): у «Роботах» їх гортає прокрутка замість картинки. */
  sequence?: { path: string; count: number };
}

/** Кейси блоку «Роботи» в порядку плану сайту: нерухомість, авто, креативна студія. */
const worksOrder: CaseKey[] = ["nordicFrame", "aethraOne", "fwd"];

export const getWorks = (dict: Dictionary): WorkItem[] =>
  worksOrder.map((key) => ({ ...cases[key], ...dict.cases[key] }));

/** Українські кейси «Робіт»: значення за замовчуванням для Storybook. */
export const works = getWorks(uk);
