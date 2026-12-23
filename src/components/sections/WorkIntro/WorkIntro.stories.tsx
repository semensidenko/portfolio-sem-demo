import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { WorkIntro } from "./WorkIntro";

const description = `
**Що це.** Перша секція сторінки «Роботи» (якір \`#work-intro\`): заголовок сторінки й короткий текст. Повний опис сторінки — \`docs/work.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`title\` | заголовок h1 | «Роботи» |
| \`body\` | текст | з \`workPage.body\` |

**Стани.** Заголовок виходить по словах, текст піднімається знизу (PageEnter); з вимкненими анімаціями лише проявляються.

**Ширина:** від 1024px (\`desk\`) — заголовок у колонках 1–3, текст у колонках 4–6; вужче — одне під одним.

**Токени:** текст \`text-section\` (\`uppercase\`), \`text-lead\`; колір \`ink\`; ширина \`max-w-page\`; відступ над секцією \`pt-section\`.

**Коли використовувати.** Лише вгорі сторінки «Роботи»: у секції h1.

**Як брати в код**

\`\`\`tsx
<WorkIntro title={t.workPage.title} body={t.workPage.body} />
\`\`\`
`;

const meta = {
  title: "Sections/WorkIntro",
  component: WorkIntro,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: { title: { control: "text" }, body: { control: "text" } },
} satisfies Meta<typeof WorkIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
