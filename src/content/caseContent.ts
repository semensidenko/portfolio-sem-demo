import Markdoc from "@markdoc/markdoc";
import type { Config, Node, RenderableTreeNode, Schema } from "@markdoc/markdoc";
import { typograph } from "@/i18n/typography";

/** Картинка кейса: адреса на сайті (`/images/work/<slug>/…`) і справжній розмір файлу. */
export interface CaseImage {
  src: string;
  width: number;
  height: number;
  /** Нерухомий кадр анімованої картинки — для тих, хто вимкнув анімації (`public/images/work-still/…`). */
  still?: string;
}

/** Розміри картинок тексту кейса за адресою. */
export type CaseImageSizes = Record<string, CaseImage>;

/** Назва тегу картинки в дереві тексту: CaseBody ставить її на всю ширину сітки. */
export const FIGURE = "CaseFigure";

const isFigure = (node: RenderableTreeNode) => Markdoc.Tag.isTag(node) && node.name === FIGURE;

/** Картинка. Файлу немає — у тексті її теж немає, щоб на сайті не було порожньої рамки. */
const image: Schema = {
  transform(node, config) {
    const size = (config.variables?.imageSizes as CaseImageSizes)[node.attributes.src];
    if (!size) return null;
    const { alt = "", title } = node.attributes;
    return new Markdoc.Tag(FIGURE, { ...size, alt, caption: title });
  },
};

/** Картинка в Markdoc лежить усередині абзацу: виносимо її з `<p>`, а текст навколо лишаємо абзацами. */
const paragraph: Schema = {
  transform(node, config) {
    const parts: RenderableTreeNode[] = [];
    let text: RenderableTreeNode[] = [];
    const flush = () => {
      if (text.some((child) => typeof child !== "string" || child.trim())) parts.push(new Markdoc.Tag("p", {}, text));
      text = [];
    };
    for (const child of node.transformChildren(config)) {
      if (isFigure(child)) {
        flush();
        parts.push(child);
      } else if (child !== null) text.push(child);
    }
    flush();
    return parts;
  },
};

/** Заголовок h1 на сторінці один — назва кейса, тому h1 у тексті стає h2. */
const heading: Schema = {
  transform: (node, config) =>
    new Markdoc.Tag(`h${Math.max(2, node.attributes.level)}`, {}, node.transformChildren(config)),
};

/** Текст — з нерозривними пробілами, як у словниках (typography.ts). */
const text: Schema = { transform: (node) => typograph(node.attributes.content) };

/** Адреси всіх картинок тексту. */
export const getImageSources = (node: Node): string[] =>
  [...node.walk()].filter((child) => child.type === "image").map((child) => child.attributes.src);

/**
 * Переклад кейса: текст перекладу, а за ним усі картинки основного тексту.
 * Описи картинок в адмінці — мовою основного тексту, тому для скрінрідера даємо назву кейса й номер.
 */
export function translateCaseContent(
  content: RenderableTreeNode[],
  translation: RenderableTreeNode[],
  title: string,
): RenderableTreeNode[] {
  const figures = content.flatMap((node) => (Markdoc.Tag.isTag(node) && isFigure(node) ? [node] : []));
  return [
    ...translation,
    ...figures.map((figure, i) => ({
      ...figure,
      attributes: { ...figure.attributes, alt: `${title} — ${i + 1}`, caption: undefined },
    })),
  ];
}

/** Текст кейса (Markdoc з Keystatic) → просте дерево тегів для CaseBody. Лише дані, тому його можна кешувати. */
export function toCaseContent(node: Node, imageSizes: CaseImageSizes): RenderableTreeNode[] {
  const config: Config = { nodes: { image, paragraph, heading, text }, variables: { imageSizes } };
  const root = Markdoc.transform(node, config);
  return Markdoc.Tag.isTag(root) ? JSON.parse(JSON.stringify(root.children)) : [];
}
