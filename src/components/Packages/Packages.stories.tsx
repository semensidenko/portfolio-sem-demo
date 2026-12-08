import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Packages } from "./Packages";

const description = `
**Що це.** Блок «Пакети» на головній (якір \`#packages\`): підпис «02 / Пакети», великий заголовок ліворуч, праворуч текст про те, що входить в обидва формати, і кнопка запиту. Під ними три картки \`PackageCard\` (лендінг, сайт і чорна «Не знаю, що обрати») та примітка про вартість. Стрілка «→» у заголовку — та сама, що в кружках кнопок (\`ArrowIcon\`), заввишки з великі літери, декоративна (\`aria-hidden\`). Кейсів у блоці навмисно немає: вони вже є на першому екрані й у «Роботах».

**Параметри (пропси) і значення за замовчуванням**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис над заголовком | «02 / Пакети» |
| \`title\` | заголовок; перенос рядка — \`\\n\` | «Лендінг або сайт → під вашу задачу» |
| \`body\` | текст праворуч від заголовка | що входить в обидва формати |
| \`ctaLabel\` | текст кнопки | «Розповісти про проєкт» |
| \`ctaHref\` | куди веде кнопка | \`#contact\` |
| \`note\` | примітка під картками | вартість після розмови |
| \`packages\` | картки, тексти зі словника мови \`src/i18n/dictionaries\` | три картки |

**Розкладка**

- **від \`desk\` (1024px)** — заголовок і текст стоять на сітці першого екрана (\`grid-cols-hero\`): текст і кнопка починаються на лінії каруселі кейсів; картки в три колонки з пропорцією \`aspect-cover\`.
- **вужче** — усе одне під одним, картки на всю ширину з висотою за вмістом. Перевіряйте кнопкою Viewport у тулбарі Storybook.

**Токени:** кольори \`ink\`, \`ink-muted\`; текст \`text-label\` (підпис), \`text-section\` (заголовок), \`text-body\`; відступи \`py-section\`, 4, 6, 8; ширина \`max-w-page\`; \`scroll-mt-header\`, щоб шапка не закривала заголовок при переході з меню.

**Коли використовувати.** Один раз на головній, після першого екрана.

**Коли ні.** На інших сторінках; для окремої картки беріть \`PackageCard\`.

**Як брати в код**

\`\`\`tsx
import { Packages } from "@/components/Packages/Packages";

<Packages />
\`\`\`
`;

const meta = {
  title: "Components/Packages",
  component: Packages,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    body: { control: "text" },
    ctaLabel: { control: "text" },
    ctaHref: { control: "text" },
    note: { control: "text" },
    packages: { control: false },
  },
} satisfies Meta<typeof Packages>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
