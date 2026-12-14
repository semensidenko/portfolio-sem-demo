import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CaseNext } from "./CaseNext";

const description = `
**Що це.** Перехід до наступного кейса внизу сторінки кейса (якір \`#case-next\`). Повний опис сторінки — \`docs/work.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис (h2) | «Наступний кейс» |
| \`title\` | назва наступного кейса | — |
| \`href\` | адреса: \`/work/<slug>\`, англійською \`/en/work/<slug>\` | — |

**Стани.** При наведенні стрілка зсувається праворуч; фокус — контур \`accent\`.

**Ширина**

- **від 1024px** (\`desk\`) — підпис у колонках 1–3, назва зі стрілкою в колонках 4–6.
- **вужче** — назва під підписом.

**Токени:** текст \`text-label\` (підпис), \`text-section\` (назва, \`uppercase\`); кольори \`ink\`, \`ink-muted\`, \`line\`, \`accent\`; відступ над секцією \`pt-section\`; проміжки 2, 6, 8.

**Коли використовувати.** Коли опублікованих кейсів хоча б два. Якщо кейс один, сторінка секцію не показує.

**Як брати в код**

\`\`\`tsx
<CaseNext label={t.casePage.next} title={next.title} href={localePath(lang, \`/work/\${next.slug}\`)} />
\`\`\`
`;

const meta = {
  title: "Sections/CaseNext",
  component: CaseNext,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: { label: { control: "text" }, title: { control: "text" }, href: { control: "text" } },
  args: { title: "Nordic Frame", href: "#" },
} satisfies Meta<typeof CaseNext>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
