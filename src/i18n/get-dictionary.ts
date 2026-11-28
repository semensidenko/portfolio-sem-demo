import type { Locale } from "./config";
import { en } from "./dictionaries/en";
import { uk } from "./dictionaries/uk";
import type { Dictionary } from "./dictionaries/uk";

const dictionaries: Record<Locale, Dictionary> = { uk, en };

/** Тексти сайту потрібною мовою. */
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export type { Dictionary };
