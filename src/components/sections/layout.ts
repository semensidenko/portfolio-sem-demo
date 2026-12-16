/**
 * Спільна розкладка секцій сторінок (src/components/sections/*), лише токени.
 * Ширина контенту — `max-w-page`, поля як у першого екрана: 16px, від 1024px 30px старого макета (7.5).
 */
export const sectionContainer = "mx-auto max-w-page px-4 desk:px-7.5";

/**
 * Спільна сітка секцій: усі секції сторінки ставлять елементи в ті самі колонки, тож краї збігаються.
 * 2 колонки до 480px, 4 від 481px (`phone`), 6 від 1024px (`desk`). Вкладені ряди — через
 * `grid-cols-subgrid`, щоб не вводити своїх колонок. Вміст секцій від `desk` починається з 4-ї колонки,
 * а вона — з лівого краю першого пункту меню в шапці («Роботи»): утиліта `grid-cols-nav` у globals.css.
 */
export const sectionGrid = "grid grid-cols-2 gap-x-6 gap-y-8 phone:grid-cols-4 desk:grid-cols-nav desk:gap-x-8";

/** Ряд під тонкою лінією через усю ширину: підпис ліворуч, вміст у колонках тієї самої сітки. */
export const sectionBand = "col-span-full grid grid-cols-subgrid gap-y-6 border-t border-line pt-3";

/** Вміст секції праворуч від підпису: увесь рядок, від `desk` — колонки 4–6. */
export const sectionContent = "col-span-full desk:col-span-3 desk:col-start-4";

/** Підпис чи заголовок секції ліворуч: увесь рядок, від `desk` — колонки 1–3. */
export const sectionLabel = "col-span-full desk:col-span-3";

/**
 * Підпис блоку з номером («02 / Досвід») — той самий стиль, що підписи блоків головної
 * (Packages, About, Contact): `text-label`, `ink-muted`, великими літерами.
 */
export const labelText = "text-label text-ink-muted uppercase";

/** Відстань між секціями сторінки: `py-section` (128px; від desk 160px макета), відступ над кожною секцією. */
export const sectionGap = "pt-section";

/** Остання секція сторінки: відступ і над нею, і під нею. */
export const sectionLast = "py-section";
