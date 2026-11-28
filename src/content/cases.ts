import type { CaseCardProps } from "@/components/CaseCard/CaseCard";
import aethraOne from "@/assets/cases/aethra-one.webp";
import fwd from "@/assets/cases/fwd.webp";
import nordicFrame from "@/assets/cases/nordic-frame.webp";
import { uk } from "@/i18n/dictionaries/uk";
import type { Dictionary } from "@/i18n/dictionaries/uk";

/** Кейси першого екрана: назва й картинка тут, формат і опис картинки — у словнику мови. */
const cases = [
  { key: "fwd", title: "FWD", image: fwd },
  { key: "aethraOne", title: "AETHRA ONE", image: aethraOne },
  { key: "nordicFrame", title: "Nordic Frame", image: nordicFrame },
] as const;

/** Кейси для каруселі потрібною мовою. Посилання поки ведуть на розділ «Роботи». */
export const getHeroCases = (dict: Dictionary): CaseCardProps[] =>
  cases.map(({ key, title, image }) => ({ title, image, href: "#works", ...dict.cases[key] }));

/** Українські кейси: значення за замовчуванням для Hero й історій Storybook. */
export const heroCases = getHeroCases(uk);
