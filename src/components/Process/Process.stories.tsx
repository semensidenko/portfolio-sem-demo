import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { en } from "@/i18n/dictionaries/en";
import { uk } from "@/i18n/dictionaries/uk";
import { Process } from "./Process";

const languages = { uk: uk.process.steps, en: en.process.steps };

const description = `
**Що це.** Чорний блок «Процес» на головній (якір \`#process\`). Ліворуч підпис «03 / Процес», заголовок і текст, праворуч на лінії каруселі кейсів — п'ять кроків уздовж вертикальної лінії. Лінією за прокруткою тече «матерія»: згусток білого пилу (\`ProcessMatter\`), який м'яко доганяє центр екрана, на швидкості витягується в краплю й лишає слід, що поволі гасне. Пройдена частина лінії біліє, крок біля згустку яскравий, пройдені — приглушені, наступні — бліді.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис над заголовком | «03 / Процес» |
| \`title\` | заголовок (великими літерами робить компонент) | «Як ми працюємо» |
| \`body\` | текст під заголовком | «П'ять кроків від розмови до передачі файлів» |
| \`steps\` | кроки по порядку; тексти — \`process\` у словниках | п'ять кроків |

**Розкладка:** від \`desk\` (1100px) сітка першого екрана — текст ліворуч (колонки 1–5), кроки праворуч (колонка 7); вужче — одне під одним.

**Доступність і рух.** Згусток і лінія декоративні (\`aria-hidden\`), кроки — звичайний список \`ol\`. Анімується, лише поки блок на екрані. З вимкненими анімаціями згустку немає, усі кроки однаково яскраві.

**Токени:** тло \`bg-accent\`, текст \`canvas\`, другорядний \`line\` (\`ink-muted\` на чорному не читається; ним — лише сама лінія); текст \`text-label\`, \`text-section\`, \`text-body\`, \`text-heading\` / від \`desk\` \`text-card\` (кроки); відступи \`py-section\`, 2, 4, 6, 8.

Прокрутіть історію, щоб побачити рух.
`;

const meta = {
  title: "Components/Process",
  component: Process,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    body: { control: "text" },
    steps: { control: "select", options: Object.keys(languages), mapping: languages },
  },
  args: { steps: languages.uk },
} satisfies Meta<typeof Process>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
