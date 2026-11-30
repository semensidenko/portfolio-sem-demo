import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Logo } from "./Logo";

const description = `
**Що це.** Логотип сайту: знак «sd.» шрифтом великого слова «design.» і дрібний підпис «SIDENKO · DESIGN» поруч, в один рядок. Стоїть у шапці замість тексту.

**Параметри (пропси) і значення за замовчуванням**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`name\` | ім'я для скрінрідера; береться зі словника мови (\`header.logo\`) | «Семен Сіденко» |
| \`variant\` | \`full\` — знак і підпис в один рядок; \`mark\` — лише знак «sd.» | \`full\` |

**Варіанти**

- **full** — у шапці сайту.
- **mark** — для вузьких місць, фавікона, аватарки.

**Стани.** Логотип статичний; колір береться з батьківського тексту (\`currentColor\`), тож на темному тлі він світлий. Видима частина прихована від скрінрідера (\`aria-hidden\`), скрінрідер читає \`name\`.

**Токени:** шрифт \`font-display\` (Urbanist), текст \`text-logo\` (знак), \`text-caption\` з \`uppercase\` (підпис).

**Коли використовувати.** У шапці й там, де потрібен знак сайту.

**Коли ні.** Не використовуйте як заголовок сторінки: заголовок — окремий \`h1\`.

**Як брати в код**

\`\`\`tsx
import { Logo } from "@/components/Logo/Logo";

<a href="#top"><Logo name={t.header.logo} /></a>
\`\`\`
`;

const meta = {
  title: "Components/Logo",
  component: Logo,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: description } },
  },
  argTypes: {
    variant: { control: "select", options: ["full", "mark"] },
    name: { control: "text" },
  },
  args: {
    variant: "full",
    name: "Семен Сіденко",
  },
} satisfies Meta<typeof Logo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
