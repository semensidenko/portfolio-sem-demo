import type { Locale } from "./config";
import { en } from "./dictionaries/en";
import { uk } from "./dictionaries/uk";
import type { Dictionary } from "./dictionaries/uk";
import { typographAll } from "./typography";

const dictionaries: Record<Locale, Dictionary> = { uk: typographAll(uk), en: typographAll(en) };

/** Тексти сайту потрібною мовою, з нерозривними пробілами (typography.ts). */
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export type { Dictionary };
