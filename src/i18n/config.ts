/** Мови сайту. Українська — основна: вона на `/`, англійська — на `/en`. */
export const locales = ["uk", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "uk";

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Адреса головної сторінки потрібною мовою: `/` для української, `/en` для англійської. */
export const homePath = (locale: Locale) => (locale === defaultLocale ? "/" : `/${locale}`);

/**
 * Адреса сторінки потрібною мовою: `localePath("uk", "/contact")` → `/contact`,
 * `localePath("en", "/contact")` → `/en/contact`. Для `"/"` — те саме, що homePath.
 */
export const localePath = (locale: Locale, path: string) =>
  path === "/" ? homePath(locale) : locale === defaultLocale ? path : `/${locale}${path}`;

/**
 * Та сама сторінка іншою мовою: з адреси браузера прибирає мовний префікс і додає потрібний.
 * `switchLocalePath("/en/contact", "uk")` → `/contact`, `switchLocalePath("/", "en")` → `/en`.
 */
export const switchLocalePath = (pathname: string, locale: Locale) => {
  const base = pathname.replace(/^\/(uk|en)(?=\/|$)/, "") || "/";
  return localePath(locale, base);
};
