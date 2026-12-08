import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { en } from "@/i18n/dictionaries/en";
import { uk } from "@/i18n/dictionaries/uk";
import { About } from "./About";

const languages = { uk: uk.about.facts, en: en.about.facts };

const description = `
**Що це.** Блок «Про мене» на головній (якір \`#about\`): підпис «04 / Про мене», велика фраза-позиціонування, що друкується по літері з чорним блимаючим курсором, коли блок з'являється на екрані (\`TypedPhrase\`, як слово «design.» на першому екрані), і чотири факти з лінією над кожним.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис над фразою | «04 / Про мене» |
| \`title\` | заголовок для скрінрідерів (на екрані його роль грає підпис) | «Про мене» |
| \`phrase\` | фраза, що друкується | позиціонування з плану сайту |
| \`facts\` | факти: підпис і значення; тексти — \`about.facts\` у словниках | досвід, сфери, інструмент, формат |
| \`moreLabel\` | текст посилання під фактами (TextLink) | «Більше про мене» |
| \`moreHref\` | куди веде посилання; без нього посилання немає | на сайті \`/about\` (\`/en/about\`) |

**Розкладка:** факти від \`desk\` (1024px) у чотири колонки, від \`phone\` (481px) — у дві, вужче — одне під одним.

**Доступність і рух.** Повна фраза для скрінрідерів є завжди; надрукована частина й курсор — декоративні. Місце під фразу зарезервоване, тож блок не стрибає. З вимкненими анімаціями фраза видна одразу, без курсора.

**Токени:** текст \`ink\`, \`ink-muted\`; \`text-label\`, \`text-section\` (фраза), \`text-body\`, \`text-heading\`; лінія \`border-ink\`; анімація \`animate-caret\` (курсор); відступи \`py-section\`, 2, 3, 6, 8.
`;

const meta = {
  title: "Components/About",
  component: About,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    phrase: { control: "text" },
    facts: { control: "select", options: Object.keys(languages), mapping: languages },
    moreLabel: { control: "text" },
    moreHref: { control: "text" },
  },
  args: { facts: languages.uk, moreHref: "/about" },
} satisfies Meta<typeof About>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
