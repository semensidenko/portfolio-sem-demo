import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { works } from "@/content/cases";
import { CaseOthers } from "./CaseOthers";

const description = `
**Що це.** Блок «Інші роботи» внизу сторінки кейса (якір \`#case-others\`). Повний опис сторінки — \`docs/work.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`title\` | заголовок h2 | «Інші роботи» |
| \`items\` | до двох кейсів: \`title\`, \`href\`, \`role\`, \`year\`, \`cover\`, \`coverAlt\`; порожній список — секції немає | — |

**Стани.** При наведенні обкладинка трохи наближається; фокус — те саме й контур \`accent\` навколо картки; натискання — назва \`ink-muted\`, обкладинка трохи відходить назад.

**Ширина:** від 1024px (\`desk\`) — картки в колонках 1–3 і 4–6; вужче — одна під одною.

**Токени:** текст \`text-label\` (заголовок), \`text-card\` (назва), \`text-body\` (роль і рік); кольори \`ink\`, \`ink-muted\`, \`line\`, \`accent\`; пропорція \`aspect-cover\`; радіус \`rounded-card\`; відступ над секцією \`pt-section\`; проміжки 3, 6, 8.

**Коли використовувати.** Лише на сторінці кейса. Повний список — WorkList.

**Як брати в код**

\`\`\`tsx
<CaseOthers title={t.casePage.others} items={others} />
\`\`\`
`;

const meta = {
  title: "Sections/CaseOthers",
  component: CaseOthers,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: { title: { control: "text" }, items: { control: "object" } },
  args: {
    items: works.slice(0, 2).map((work, i) => ({
      title: work.title,
      href: `#case-${i + 1}`,
      role: "UI/UX-дизайнер",
      year: 2026,
      cover: { src: work.image.src, width: work.image.width, height: work.image.height },
      coverAlt: work.alt,
    })),
  },
} satisfies Meta<typeof CaseOthers>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
