import { createElement, Fragment } from "react";
import type { ReactNode } from "react";
import Image, { getImageProps } from "next/image";
import Markdoc from "@markdoc/markdoc";
import type { RenderableTreeNode } from "@markdoc/markdoc";
import { FIGURE } from "@/content/caseContent";
import { RevealWords } from "../../Reveal/RevealWords";
import { sectionBand, sectionContainer, sectionContent, sectionGap, sectionGrid, sectionLabel } from "../layout";

export interface CaseBodyProps {
  /** Текст кейса: дерево тегів з `toCaseContent` (src/content/caseContent.ts). */
  content: RenderableTreeNode[];
}

/** Вигляд елементів тексту: усе, що вміє редактор Keystatic, лише токенами. */
const textStyles: Record<string, string> = {
  p: "text-body text-ink-muted",
  h3: "text-heading text-ink",
  h4: "text-lead text-ink",
  h5: "text-body text-ink",
  h6: "text-body text-ink",
  ul: "flex list-disc flex-col gap-2 pl-6 text-body text-ink-muted",
  ol: "flex list-decimal flex-col gap-2 pl-6 text-body text-ink-muted",
  strong: "font-bold text-ink",
  a: "text-ink underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
  blockquote: "flex flex-col gap-3 border-l border-ink pl-6",
  hr: "border-line",
  pre: "overflow-x-auto bg-surface p-4 text-body",
  table: "w-full text-left text-body text-ink-muted",
  th: "border-b border-ink py-2 pr-4 text-ink",
  td: "border-b border-line py-2 pr-4 align-top",
};

/**
 * Картинка тексту у своїх пропорціях, на всю ширину стрічки. Підпис (поле Title в редакторі) — під нею,
 * з тих самих полів, що й текст.
 */
function CaseFigure({ node }: { node: InstanceType<typeof Markdoc.Tag> }) {
  const { src, width, height, alt, caption, still } = node.attributes;
  const size = { width, height, quality: 95, sizes: "100vw" };
  return (
    <figure>
      {/* Картинка розкривається знизу (ScrollReveal). Без паралакса: картинки стоять суцільною стрічкою, і зсув дав би щілини. */}
      <div data-reveal="photo" className="overflow-hidden rounded-card bg-line">
        <picture>
          {/* Анімована картинка: хто вимкнув анімації, бачить нерухомий кадр. */}
          {still && (
            <source media="(prefers-reduced-motion: reduce)" srcSet={getImageProps({ src: still, alt, ...size }).props.srcSet} sizes={size.sizes} />
          )}
          <Image src={src} alt={alt} {...size} className="block h-auto w-full" />
        </picture>
      </div>
      {caption && (
        <figcaption data-reveal="up" className={`${sectionContainer} py-3 text-body text-ink-muted`}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

const isTag = Markdoc.Tag.isTag;

/**
 * Дерево тегів → React. Атрибути беремо лише ті, що потрібні розмітці. `reveal` — елемент сам виходить при
 * прокрутці (абзаци розділу); у списку по черзі виходять пункти.
 */
function render(node: RenderableTreeNode, key: number, reveal = false): ReactNode {
  if (Array.isArray(node)) return <Fragment key={key}>{node.map((n, i) => render(n, i, reveal))}</Fragment>;
  if (!isTag(node)) return typeof node === "string" || typeof node === "number" ? node : null;
  if (node.name === FIGURE) return <CaseFigure key={key} node={node} />;

  const { href, start, colspan, rowspan } = node.attributes;
  const isList = node.name === "ul" || node.name === "ol";
  const isTable = node.name === "table";
  const children = node.children.map((n, i) => render(n, i, reveal && isList));
  const up = reveal ? "up" : undefined;
  const element = createElement(
    node.name,
    { key, href, start, colSpan: colspan, rowSpan: rowspan, className: textStyles[node.name], "data-reveal": isList || isTable ? undefined : up },
    ...children,
  );
  // Широка таблиця гортається сама, а не розсуває сторінку.
  return isTable ? (
    <div key={key} data-reveal={up} className="overflow-x-auto">
      {element}
    </div>
  ) : (
    element
  );
}

const isNamed = (node: RenderableTreeNode, name: string) => isTag(node) && node.name === name;

/** Ділить текст на частини: розділ починається з h2, а сусідні картинки збираються в одну стрічку. */
function splitContent(content: RenderableTreeNode[]): RenderableTreeNode[][] {
  const parts: RenderableTreeNode[][] = [];
  content.forEach((node, i) => {
    const starts = i === 0 || isNamed(node, "h2") || isNamed(node, FIGURE) !== isNamed(content[i - 1], FIGURE);
    if (starts) parts.push([]);
    parts[parts.length - 1].push(node);
  });
  return parts;
}

/**
 * Блок `#case-content` сторінки кейса: текст і картинки з Keystatic, гортається як проєкт на Behance.
 * Сусідні картинки йдуть суцільною стрічкою на всю ширину екрана (до `max-w-page`), одна під одною без проміжків.
 * Текст між ними — на спільній сітці секцій: заголовок другого рівня починає розділ під тонкою лінією
 * (`text-card`, колонки 1–3), текст (`text-body`) — у колонках 4–6. Вужче 1024px — одне під одним.
 */
export function CaseBody({ content }: CaseBodyProps) {
  if (content.length === 0) return null;

  return (
    <div id="case-content" className={`${sectionGap} flex flex-col gap-section text-ink`}>
      {splitContent(content).map((part, i) => {
        if (isNamed(part[0], FIGURE)) {
          return (
            <div key={i} className="mx-auto w-full max-w-page">
              {part.map((n, k) => render(n, k))}
            </div>
          );
        }
        const title = isNamed(part[0], "h2") ? part[0] : null;
        const text = title ? part.slice(1) : part;
        return (
          <section key={i} className={`${sectionContainer} w-full`}>
            <div className={sectionGrid}>
              {/* Лінія малюється зліва направо, заголовок — по словах, текст піднімається слідом (ScrollReveal). */}
              <div data-reveal="line" className={sectionBand}>
                {isTag(title) && (
                  <h2 className={`${sectionLabel} text-card wrap-break-word`}>
                    {/* По словах — лише простий текст; з посиланням чи виділенням заголовок з'являється цілим. */}
                    {title.children.every((c) => typeof c === "string") ? (
                      <RevealWords text={title.children.join("")} />
                    ) : (
                      <span data-reveal="up" className="block">
                        {title.children.map((n, k) => render(n, k))}
                      </span>
                    )}
                  </h2>
                )}
                {text.length > 0 && (
                  <div className={`${sectionContent} flex min-w-0 flex-col gap-4 wrap-break-word`}>{text.map((n, k) => render(n, k, true))}</div>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
