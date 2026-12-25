/** Службові слова, що не висять у кінці рядка: 1–2 літери кирилицею («в», «і», «на») і прийменники та «або» з трьох. */
const SHORT = "(?:[\\u0400-\\u04ff]{1,2}|[Вв]ід|[Дд]ля|[Пп]ро|[Бб]ез|[Пп]ід|[Нн]ад|[Пп]ри|[Аа]бо)";
/** Коротке слово перед довшим. Перед іншим коротким не склеюємо (див. typograph). */
const SHORT_WORD = new RegExp(`(?<![\\p{L}\\p{N}\\u00a0'’-])(${SHORT}) (?!${SHORT}(?!\\p{L}))(?=[^\\s]{3}|\\d)`, "gu");
/** Число й слово за ним: «2 раунди», «5 тижнів». */
const NUMBER = /(?<![\p{L}\p{N}])(\d+(?:–\d+)?) (?=\p{L})/gu;
/** Проміжок «3–5»: після тире рядок не рветься (невидимий з'єднувач U+2060). */
const RANGE = /(\d–)(?=\d)/g;
/** Тире не починає рядок. */
const DASH = / (?=— )/g;

/**
 * Нерозривні пробіли там, де рядок не можна рвати. Два короткі слова поспіль не склеюються («Як ми працюємо» →
 * лише «ми працюємо»), щоб великі заголовки вміщалися на вузькому телефоні.
 */
export const typograph = (text: string): string =>
  text
    .replace(SHORT_WORD, "$1\u00a0")
    .replace(NUMBER, "$1\u00a0")
    .replace(RANGE, "$1\u2060")
    .replace(DASH, "\u00a0");

/** Те саме для всіх рядків об'єкта. `meta` (заголовок вкладки й опис для пошуку) не чіпаємо. */
export function typographAll<T>(value: T): T {
  if (typeof value === "string") return typograph(value) as T;
  if (Array.isArray(value)) return value.map(typographAll) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, key === "meta" || key === "metaTitle" ? item : typographAll(item)]),
    ) as T;
  }
  return value;
}
