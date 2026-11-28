/** Мови сайту. Українська — основна: вона на `/`, англійська — на `/en`. */
export const locales = ["uk", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "uk";

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Адреса головної сторінки потрібною мовою: `/` для української, `/en` для англійської. */
export const homePath = (locale: Locale) => (locale === defaultLocale ? "/" : `/${locale}`);
