import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AboutTools } from "./AboutTools";

const description = `
**Що це.** Секція «Інструменти» сторінки «Про мене» (якір \`#about-tools\`): над нею лінія \`line\`, підпис «04 / Інструменти» (заголовок h2 — для скрінрідера) і назви інструментів рядками, між рядками — лінія \`ink\`, як у секції «Як я працюю». Повний опис сторінки — \`docs/about.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис з номером, як підписи блоків головної | «04 / Інструменти» |
| \`title\` | заголовок h2 для скрінрідера (на екрані — підпис) | «Інструменти» |
| \`items\` | список назв | п'ять інструментів з \`aboutPage.tools.items\` |

**Варіанти і стани.** Варіантів немає, рядки не натискаються. На сайті при прокрутці лінії малюються зліва направо, назви піднімаються по черзі (Reveal); з вимкненими анімаціями лише проявляються.

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій (6 колонок): підпис у колонках 1–3, назви в колонках 4–6.
- **вужче** — підпис над списком.

**Токени:** текст \`text-label\` (підпис, \`uppercase\`), \`text-heading\` (назва); кольори \`ink\`, \`ink-muted\`, \`line\`; ширина \`max-w-page\`; відступ над секцією \`pt-section\`; проміжки 3, 6, 8.

**Коли використовувати.** Короткий перелік назв без пояснень. Якщо до кожного пункту потрібне пояснення, беріть **AboutApproach**.

**Як брати в код**

\`\`\`tsx
<AboutTools label={t.aboutPage.tools.label} title={t.aboutPage.tools.title} items={t.aboutPage.tools.items} />
\`\`\`
`;

const meta = {
  title: "Sections/AboutTools",
  component: AboutTools,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    items: { control: "object" },
  },
} satisfies Meta<typeof AboutTools>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
