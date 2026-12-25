import { existsSync } from "node:fs";
import path from "node:path";
import { createReader } from "@keystatic/core/reader";
import { createGitHubReader } from "@keystatic/core/reader/github";
import type { RenderableTreeNode } from "@markdoc/markdoc";
import { imageSize } from "image-size";
import { imageSizeFromFile } from "image-size/fromFile";
import { cacheLife } from "next/cache";
import { cookies, draftMode } from "next/headers";
import type { Locale } from "@/i18n/config";
import { typograph } from "@/i18n/typography";
import keystaticConfig from "../../keystatic.config";
import { getImageSources, toCaseContent, translateCaseContent } from "./caseContent";
import type { CaseImage, CaseImageSizes } from "./caseContent";
import { PREVIEW_BRANCH_COOKIE, PREVIEW_TOKEN_COOKIE } from "./preview";

/** Кейс у списку: усе, крім тексту. */
export interface WorkSummary {
  slug: string;
  title: string;
  role: string;
  year: number;
  tags: string[];
  format: string;
  sphere: string;
  summary: string;
  cover: CaseImage | null;
  coverAlt: string;
  /** Картинка для шерингу (JPG або PNG): її показують месенджери, коли діляться посиланням. */
  shareImage: CaseImage | null;
}

/** Кейс із Keystatic для сторінки `/work/<slug>`. */
export interface WorkCase extends WorkSummary {
  content: RenderableTreeNode[];
}

/**
 * Файли кейсів читаємо з проєкту й у GitHub-режимі: кожне збереження в адмінці — коміт,
 * після якого Vercel збирає сайт заново, тож під час збірки файли завжди свіжі.
 */
const projectReader = createReader(process.cwd(), keystaticConfig);

/** Звідки читаємо кейси: файли проєкту або, у превʼю на живому сайті, свіжий стан репозиторію. */
interface WorkSource {
  reader: Pick<typeof projectReader, "collections">;
  readImage: (src: string) => Promise<CaseImage | null>;
  /** Показувати чернетки: лише в режимі превʼю. */
  drafts: boolean;
}

const toCaseImage = (src: string, size: { width: number; height: number; orientation?: number }): CaseImage => {
  const { width, height, orientation = 1 } = size;
  // Фото з телефона буває записане «на боці» (EXIF 5–8): на сайті його повернуто.
  return orientation >= 5 ? { src, width: height, height: width } : { src, width, height };
};

const missingImage = (src: string, error: unknown) => {
  console.warn(`Кейс: не вдалося прочитати картинку ${src}`, error);
  return null;
};

const projectFiles: WorkSource = {
  reader: projectReader,
  async readImage(src) {
    try {
      // У тексті кейса Keystatic пише адресу закодованою (пробіл — %20), а файл на диску — зі звичайною назвою.
      const file = (url: string) => path.join(process.cwd(), "public", decodeURI(url));
      const image = toCaseImage(src, await imageSizeFromFile(file(src)));
      const still = src.replace("/images/work/", "/images/work-still/");
      return still !== src && existsSync(file(still)) ? { ...image, still } : image;
    } catch (error) {
      return missingImage(src, error);
    }
  },
  drafts: false,
};

/** Кейси просто з репозиторію: превʼю не чекає, поки Vercel збере сайт. */
function repositoryFiles(repo: `${string}/${string}`, branch: string, token: string): WorkSource {
  return {
    reader: createGitHubReader(keystaticConfig, { repo, ref: branch, token }),
    async readImage(src) {
      const url = `https://raw.githubusercontent.com/${repo}/${encodeURIComponent(branch)}/public${encodeURI(decodeURI(src))}`;
      try {
        // Розмір записано на початку файлу, тож усю картинку не вантажимо.
        const response = await fetch(url, { headers: { Range: "bytes=0-262143" }, cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return toCaseImage(url, imageSize(new Uint8Array(await response.arrayBuffer())));
      } catch (error) {
        return missingImage(src, error);
      }
    },
    drafts: true,
  };
}

/** Джерело для превʼю; null — звичайний показ. Режим вмикає лише /api/preview/start, перевіривши доступ. */
async function getPreviewSource(): Promise<WorkSource | null> {
  if (!(await draftMode()).isEnabled) return null;
  const { storage } = keystaticConfig;
  if (storage.kind !== "github") return { ...projectFiles, drafts: true };

  const jar = await cookies();
  const token = jar.get(PREVIEW_TOKEN_COOKIE)?.value;
  const branch = jar.get(PREVIEW_BRANCH_COOKIE)?.value;
  // Вхід в адмінку закінчився — чернеток не показуємо.
  return token && branch ? repositoryFiles(storage.repo as `${string}/${string}`, branch, token) : null;
}

type WorkEntry = NonNullable<Awaited<ReturnType<WorkSource["reader"]["collections"]["work"]["read"]>>>;

/** Поля кейса без тексту, з розмірами картинок. Чого не перекладено, те показуємо українською. */
async function toSummary(source: WorkSource, slug: string, entry: WorkEntry, lang: Locale): Promise<WorkSummary> {
  const translation = lang === "en" ? entry.en : null;
  const [cover, shareImage] = await Promise.all(
    [entry.cover, entry.shareImage].map((src) => (src ? source.readImage(src) : null)),
  );
  return {
    slug,
    title: entry.title,
    role: translation?.role || entry.role,
    year: entry.year,
    tags: [...(translation?.tags.length ? translation.tags : entry.tags)],
    format: translation?.format || entry.format,
    sphere: translation?.sphere || entry.sphere,
    summary: typograph(translation?.summary || entry.summary),
    cover,
    coverAlt: translation?.coverAlt || entry.coverAlt,
    shareImage,
  };
}

async function readWorkList(source: WorkSource, lang: Locale): Promise<WorkSummary[]> {
  const entries = await source.reader.collections.work.all();
  return Promise.all(
    entries
      .filter(({ entry }) => source.drafts || !entry.draft)
      .sort((a, b) => a.entry.order - b.entry.order || a.slug.localeCompare(b.slug))
      .map(({ slug, entry }) => toSummary(source, slug, entry, lang)),
  );
}

async function readWorkCase(source: WorkSource, slug: string, lang: Locale): Promise<WorkCase | null> {
  // Адресу звіряємо зі списком файлів, а не підставляємо в шлях.
  if (!(await source.reader.collections.work.list()).includes(slug)) return null;
  const entry = await source.reader.collections.work.read(slug);
  if (!entry || (entry.draft && !source.drafts)) return null;

  const { node } = await entry.content();
  const sources = getImageSources(node);
  const images = await Promise.all(sources.map(source.readImage));
  const sizes: CaseImageSizes = Object.fromEntries(images.flatMap((image, i) => (image ? [[sources[i], image]] : [])));

  let content = toCaseContent(node, sizes);
  if (lang === "en") {
    const translation = toCaseContent((await entry.en.content()).node, {});
    if (translation.length > 0) content = translateCaseContent(content, translation, entry.title);
  }

  return { ...(await toSummary(source, slug, entry, lang)), content };
}

/**
 * Сторінки оновлює нова збірка, а не час: на сервері Vercel файлів кейсів уже немає.
 * У dev кеш живе секунду, щоб правки з локальної адмінки було видно після оновлення сторінки.
 */
const YEAR = 60 * 60 * 24 * 365;
const caseLife = { revalidate: process.env.NODE_ENV === "development" ? 1 : YEAR };

/** Опубліковані кейси (без чернеток) за полем Order, потрібною мовою. */
export async function getPublishedWorks(lang: Locale): Promise<WorkSummary[]> {
  "use cache";
  cacheLife(caseLife);
  return readWorkList(projectFiles, lang);
}

async function getPublishedCase(slug: string, lang: Locale): Promise<WorkCase | null> {
  "use cache";
  cacheLife(caseLife);
  return readWorkCase(projectFiles, slug, lang);
}

/** Кейси за полем Order: опубліковані, а в режимі превʼю — разом із чернетками. */
export async function getWorkList(lang: Locale): Promise<WorkSummary[]> {
  const preview = await getPreviewSource();
  return preview ? readWorkList(preview, lang) : getPublishedWorks(lang);
}

/** Кейс за адресою; null, якщо такого немає або це чернетка (її видно лише в режимі превʼю). */
export async function getWorkCase(slug: string, lang: Locale): Promise<WorkCase | null> {
  const preview = await getPreviewSource();
  return preview ? readWorkCase(preview, slug, lang) : getPublishedCase(slug, lang);
}
