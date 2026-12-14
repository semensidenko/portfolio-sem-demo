import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Markdoc from "@markdoc/markdoc";
import fwd from "@/assets/cases/fwd.webp";
import portrait from "@/assets/portrait.png";
import { toCaseContent } from "@/content/caseContent";
import { CaseBody } from "./CaseBody";

const description = `
**Що це.** Текст і картинки кейса (блок \`#case-content\`) з поля Case text у Keystatic. Повний опис сторінки — \`docs/work.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`content\` | дерево тегів з \`toCaseContent\` (\`src/content/caseContent.ts\`); порожнє — блоку немає | — |

У Controls міняється сам текст (\`markdown\`), як у редакторі Keystatic.

**Варіанти.** Заголовок другого рівня (h2) починає новий розділ під лінією; h1 у тексті теж стає h2, бо h1 сторінки — назва кейса. Підтримано h3–h6, абзаци, жирний, курсив, посилання, списки, цитати, таблиці, лінії й код. Сусідні картинки збираються в суцільну стрічку на всю ширину екрана без проміжків, як проєкт на Behance; Title картинки — підпис під нею. Картинка, файлу якої немає, не показується.

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій: заголовок розділу в колонках 1–3, текст у колонках 4–6; стрічка картинок — від краю до краю екрана (до \`max-w-page\`).
- **вужче** — одне під одним.

**Токени:** текст \`text-card\` (h2), \`text-heading\` (h3), \`text-lead\` (h4), \`text-body\`; кольори \`ink\`, \`ink-muted\`, \`line\`, \`surface\` (код); радіус \`rounded-card\`; відступ над розділом \`section\`; проміжки 2, 3, 4, 6. Між картинками стрічки проміжків немає.

**Коли використовувати.** Для тексту кейсів. Для секцій з постійними текстами — окремі компоненти.

**Як брати в код**

\`\`\`tsx
const work = await getWorkCase(slug);
<CaseBody content={work.content} />
\`\`\`
`;

const markdown = `## Заголовок розділу

Абзац тексту: **головна думка** жирним, [посилання](https://www.behance.net/semensidenko) підкреслене.

- Перший пункт списку
- Другий пункт списку

![Горизонтальна картинка](/wide)

![Вертикальна картинка](/tall)

## Другий розділ

### Підзаголовок

Текст під підзаголовком.

> Цитата клієнта.

![Картинка з підписом](/wide "Підпис під картинкою")
`;

/** Адреси з тексту історії → картинки з `src/assets` (файлів з `public` Storybook не бачить). */
const images = {
  "/wide": { src: fwd.src, width: fwd.width, height: fwd.height },
  "/tall": { src: portrait.src, width: portrait.width, height: portrait.height },
};

type StoryArgs = ComponentProps<typeof CaseBody> & { markdown: string };

const meta = {
  title: "Sections/CaseBody",
  component: CaseBody,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: {
    markdown: { control: "text", description: "Текст кейса, як у Keystatic (лише для історії)" },
    content: { control: false },
  },
  args: { markdown, content: [] },
  render: (args) => <CaseBody content={toCaseContent(Markdoc.parse(args.markdown), images)} />,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
