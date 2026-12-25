import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PrivacyText } from "./PrivacyText";

const description = `
**Що це.** Розділи політики конфіденційності (якір \`#privacy-text\`): заголовок h2 і текст, над кожним розділом лінія \`line\`. Повний опис сторінки — \`docs/privacy.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`items\` | розділи \`{ title, text[], list?, links? }\` | \`privacyPage.items\` |
| \`email\` | пошта для запитів, посиланням в останньому розділі | \`footer.email\` |
| \`newTab\` | примітка для скрінрідера | «(відкриється в новій вкладці)» |

**Стани.** Посилання: у спокої лінія, при наведенні вона зникає, при натисканні текст \`ink-muted\`, фокус — контур \`accent\`. Рядки виходять по черзі при прокрутці (Reveal); з вимкненими анімаціями лише проявляються.

**Ширина.** Від 1024px (\`desk\`) — заголовок у колонках 1–3, текст у 4–6; вужче — одне під одним.

**Токени:** \`text-heading\`, \`text-body\`; \`ink\`, \`ink-muted\`, \`line\`, \`accent\`; \`max-w-page\`, \`py-section\`; проміжки 2, 4, 6, 8.

**Коли використовувати.** Для юридичного тексту розділами. Для коротких тез — **AboutApproach**.

**Як брати в код**

\`\`\`tsx
<PrivacyText items={t.items} email={footer.email} newTab={footer.newTab} />
\`\`\`
`;

const meta = {
  title: "Sections/PrivacyText",
  component: PrivacyText,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: {
    items: { control: "object" },
    email: { control: "text" },
    newTab: { control: "text" },
  },
} satisfies Meta<typeof PrivacyText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
