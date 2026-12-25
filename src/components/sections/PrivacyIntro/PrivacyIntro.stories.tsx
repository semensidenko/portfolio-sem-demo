import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PrivacyIntro } from "./PrivacyIntro";

const description = `
**Що це.** Перша секція сторінки політики конфіденційності (якір \`#privacy-intro\`): підпис із назвою документа, короткий заголовок h1, головне одним абзацом і дата останньої зміни. Повний опис сторінки — \`docs/privacy.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | повна назва документа | «Політика конфіденційності» |
| \`title\` | заголовок h1 | «Ваші дані» |
| \`body\` | головне одним абзацом | \`privacyPage.intro\` |
| \`updated\` | дата зміни | \`privacyPage.updated\` |

**Стани.** Елементи один раз виходять по черзі (PageEnter); з вимкненими анімаціями лише проявляються.

**Ширина.** Від 1024px (\`desk\`) — заголовок у колонках 1–3, текст у 4–6; вужче — одне під одним.

**Токени:** \`text-label\`, \`text-section\`, \`text-lead\`, \`text-body\`; \`ink\`, \`ink-muted\`; \`max-w-page\`, \`pt-section\`.

**Коли використовувати.** Лише на сторінці \`/privacy\`.

**Як брати в код**

\`\`\`tsx
<PrivacyIntro label={t.label} title={t.title} body={t.intro} updated={t.updated} />
\`\`\`
`;

const meta = {
  title: "Sections/PrivacyIntro",
  component: PrivacyIntro,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    body: { control: "text" },
    updated: { control: "text" },
  },
} satisfies Meta<typeof PrivacyIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
