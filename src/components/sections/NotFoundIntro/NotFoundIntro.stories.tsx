import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NotFoundIntro } from "./NotFoundIntro";

const description = `
**Що це.** Єдина секція сторінки 404 (якір \`#not-found\`): підпис, заголовок, пояснення, два шляхи далі й об'ємна сцена з пилу: крізь нуль у «404» літає літак. Опис сторінки — \`docs/404.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис над заголовком | «Помилка 404» |
| \`title\` | заголовок h1 | «Такої сторінки немає» |
| \`body\` | що сталося й що робити | з \`notFound.body\` |
| \`homeLabel\`, \`homeHref\` | кнопка на головну | «На головну», \`/\` |
| \`worksLabel\`, \`worksHref\` | посилання на роботи | «Дивитися роботи», \`/work\` |

**Стани.** Тексти й кнопки виходять по черзі (PageEnter). Пил збирається в цифри й літак; сцену можна крутити мишею чи пальцем, потім вона стає на місце, курсор здуває пил. З вимкненими анімаціями — нерухомий кадр, без WebGL — плоске «404» (DustWord). Сцена \`aria-hidden\`: скрінрідер читає підпис.

**Ширина:** від 1024px (\`desk\`) — заввишки з екран, текст ліворуч, сцена праворуч, вужче — одне під одним.

**Токени:** \`text-label\`, \`text-section\`, \`text-lead\`; кольори \`ink\`, \`ink-muted\`; відступи 6 і 8.

**Коли використовувати.** Лише на сторінці 404.

**Як брати в код**

\`\`\`tsx
<NotFoundIntro label={t.label} title={t.title} body={t.body} homeHref="/" worksHref="/work" />
\`\`\`
`;

const meta = {
  title: "Sections/NotFoundIntro",
  component: NotFoundIntro,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: { label: { control: "text" }, title: { control: "text" }, body: { control: "text" } },
} satisfies Meta<typeof NotFoundIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
