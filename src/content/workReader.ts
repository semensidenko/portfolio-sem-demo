import path from "node:path";
import { createReader } from "@keystatic/core/reader";
import type { RenderableTreeNode } from "@markdoc/markdoc";
import { imageSizeFromFile } from "image-size/fromFile";
import { cacheLife } from "next/cache";
import keystaticConfig from "../../keystatic.config";
import { getImageSources, toCaseContent } from "./caseContent";
import type { CaseImage, CaseImageSizes } from "./caseContent";

/** Кейс у списку: усе, крім тексту. */
export interface WorkSummary {
  slug: string;
  title: string;
  format: string;
  sphere: string;
  summary: string;
  cover: CaseImage | null;
  coverAlt: string;
}

/** Кейс із Keystatic для сторінки `/work/<slug>`. */
export interface WorkCase extends WorkSummary {
  content: RenderableTreeNode[];
}

/**
 * Файли кейсів читаємо з проєкту й у GitHub-режимі: кожне збереження в адмінці — коміт,
 * після якого Vercel збирає сайт заново, тож під час збірки файли завжди свіжі.
 */
const reader = createReader(process.cwd(), keystaticConfig);

/**
 * Сторінки оновлює нова збірка, а не час: на сервері Vercel файлів кейсів уже немає.
 * У dev кеш живе секунду, щоб правки з локальної адмінки було видно після оновлення сторінки.
 */
const YEAR = 60 * 60 * 24 * 365;
const caseLife = { revalidate: process.env.NODE_ENV === "development" ? 1 : YEAR };

/** Розмір картинки з `public`; null, якщо файлу немає. */
async function readImage(src: string): Promise<CaseImage | null> {
  try {
    // У тексті кейса Keystatic пише адресу закодованою (пробіл — %20), а файл на диску — зі звичайною назвою.
    const file = path.join(process.cwd(), "public", decodeURI(src));
    const { width, height, orientation = 1 } = await imageSizeFromFile(file);
    // Фото з телефона буває записане «на боці» (EXIF 5–8): на сайті його повернуто.
    return orientation >= 5 ? { src, width: height, height: width } : { src, width, height };
  } catch (error) {
    console.warn(`Кейс: не вдалося прочитати картинку ${src}`, error);
    return null;
  }
}

type WorkEntry = NonNullable<Awaited<ReturnType<typeof reader.collections.work.read>>>;

/** Поля кейса без тексту, з розміром обкладинки. */
const toSummary = async (slug: string, entry: WorkEntry): Promise<WorkSummary> => ({
  slug,
  title: entry.title,
  format: entry.format,
  sphere: entry.sphere,
  summary: entry.summary,
  cover: entry.cover ? await readImage(entry.cover) : null,
  coverAlt: entry.coverAlt,
});

/** Опубліковані кейси (без чернеток) за полем Order. */
export async function getWorkList(): Promise<WorkSummary[]> {
  "use cache";
  cacheLife(caseLife);
  const entries = await reader.collections.work.all();
  return Promise.all(
    entries
      .filter(({ entry }) => !entry.draft)
      .sort((a, b) => a.entry.order - b.entry.order || a.slug.localeCompare(b.slug))
      .map(({ slug, entry }) => toSummary(slug, entry)),
  );
}

/** Кейс за адресою; null, якщо такого немає або це чернетка. */
export async function getWorkCase(slug: string): Promise<WorkCase | null> {
  "use cache";
  cacheLife(caseLife);
  // Адресу звіряємо зі списком файлів, а не підставляємо в шлях.
  if (!(await reader.collections.work.list()).includes(slug)) return null;
  const entry = await reader.collections.work.read(slug);
  if (!entry || entry.draft) return null;

  const { node } = await entry.content();
  const images = await Promise.all(getImageSources(node).map(readImage));
  const sizes: CaseImageSizes = Object.fromEntries(images.flatMap((image) => (image ? [[image.src, image]] : [])));

  return { ...(await toSummary(slug, entry)), content: toCaseContent(node, sizes) };
}
