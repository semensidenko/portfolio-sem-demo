import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { works } from "@/content/cases";
import { WorkList } from "./WorkList";

const description = `
**Що це.** Список кейсів сторінки «Роботи» (якір \`#work-list\`). Кейси — з Keystatic, за полем Order. Повний опис сторінки — \`docs/work.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`title\` | назва списку для скрінрідера (h2) | «Кейси» |
| \`items\` | кейси: \`title\`, \`href\`, \`format\`, \`role\`, \`year\`, \`tags\`, \`summary\`, \`cover\`, \`coverAlt\`; порожній список — секції немає | — |

**Стани.** При наведенні на рядок кружок зі стрілкою заливається \`accent\`, обкладинка трохи наближається; фокус — те саме й контур \`accent\` навколо рядка; натискання — кружок \`ink-muted\`, обкладинка трохи відходить назад. Без обкладинки — порожня рамка \`line\`.

**Ширина**

- **від 1024px** (\`desk\`) — текст у колонках 1–3, обкладинка в колонках 4–6.
- **вужче** — одне під одним.

**Токени:** текст \`text-label\` (номер і формат), \`text-section\` (назва, \`uppercase\`), \`text-heading\` (роль і рік), \`text-body\` (опис, теги); кольори \`ink\`, \`ink-muted\`, \`line\`, \`accent\`, \`canvas\`; пропорція \`aspect-cover\`; радіуси \`rounded-card\`, \`rounded-control\`; кружок \`size-cta\`; відступ над секцією \`pt-section\`; проміжки 2, 3, 6, 8.

**Коли використовувати.** Для повного списку робіт. На головній кейси показує CaseCarousel.

**Як брати в код**

\`\`\`tsx
<WorkList title={t.workPage.listTitle} items={items} />
\`\`\`
`;

const meta = {
  title: "Sections/WorkList",
  component: WorkList,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: { title: { control: "text" }, items: { control: "object" } },
  args: {
    items: works.map((work, i) => ({
      title: work.title,
      href: `#case-${i + 1}`,
      format: work.format,
      role: "UI/UX-дизайнер",
      year: 2026,
      tags: [work.sphere, "UI/UX"],
      summary: work.description,
      cover: { src: work.image.src, width: work.image.width, height: work.image.height },
      coverAlt: work.alt,
    })),
  },
} satisfies Meta<typeof WorkList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
