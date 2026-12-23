import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AboutApproach } from "./AboutApproach";

const description = `
**Що це.** Секція «Як я працюю» сторінки «Про мене» (якір \`#about-approach\`): над нею лінія \`line\`, підпис «03 / Як я працюю» (заголовок h2 — для скрінрідера) і принципи рядками, які читаються згори вниз. Між рядками — лінія \`ink\`, у рядку теза \`text-heading\` і пояснення \`text-body\` \`ink-muted\`, як факти в блоці «Про мене» на головній. Повний опис сторінки — \`docs/about.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис з номером, як підписи блоків головної | «03 / Як я працюю» |
| \`title\` | заголовок h2 для скрінрідера (на екрані — підпис) | «Як я працюю» |
| \`items\` | список \`{ title, text }\` | п'ять принципів з \`aboutPage.approach.items\` |

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій (6 колонок): підпис у колонках 1–3, у рядку теза в колонці 4, пояснення в 5–6 (ті самі краї, що в біо першої секції).
- **від 481px** (\`phone\`) — підпис над списком, у рядку теза ліворуч (колонки 1–2), пояснення праворуч (3–4).
- **вужче** — усе одне під одним.

**Токени:** текст \`text-label\` (підпис, \`uppercase\`), \`text-heading\` (теза), \`text-body\` (пояснення); кольори \`ink\`, \`ink-muted\`, \`line\`; ширина \`max-w-page\`; відступ над секцією \`pt-section\`; проміжки 2, 3, 6, 8.

**Як брати в код**

\`\`\`tsx
<AboutApproach title={t.aboutPage.approach.title} items={t.aboutPage.approach.items} />
\`\`\`
`;

const meta = {
  title: "Sections/AboutApproach",
  component: AboutApproach,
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
} satisfies Meta<typeof AboutApproach>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
