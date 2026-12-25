import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import dots from "@/assets/packages/dots.webp";
import { PackageCard } from "./PackageCard";

const images = { none: undefined, dots };

const description = `
**Що це.** Картка пакета для блоку «Пакети»: номер і категорія, кружок зі стрілкою, велика назва формату, для кого він і факти через «/». Уся картка — одне посилання на форму запиту.

**Параметри (пропси) і значення за замовчуванням**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`number\` | номер: «01» | — |
| \`category\` | категорія під номером: «Одна сторінка» | — |
| \`title\` | назва формату; перенос рядка — \`\\n\` | — |
| \`description\` | для кого формат, одне речення | — |
| \`facts\` | список фактів: «1 сторінка», «1–2 тижні», «Figma» | — |
| \`href\` | куди веде картка (зараз \`#contact\`) | — |
| \`image\` | картинка-тло з \`src/assets\`, декоративна (наприклад, \`src/assets/packages/dots.webp\`). При наведенні повільно наближається | — |
| \`dots\` | анімоване тло (\`DotField.tsx\`): дрібний пил спіраллю рівно по центру, що сам повільно пливе; курсор — як вітер: коли ведеш мишею чи пальцем по картці, пилинки поруч здуває в бік руху, і вони поволі повертаються на місця; колір — \`canvas\`; з вимкненими анімаціями нерухоме. На сайті — у темної картки | \`false\` |
| \`tone\` | \`light\` — пакет; \`dark\` — акцентна картка «Не знаю, що обрати» | \`light\` |

**Варіанти**

- **light** — фон \`canvas\`, рамка \`line\`, текст \`ink\`, приглушений текст \`ink-muted\`, кружок \`accent\` зі стрілкою \`canvas\`.
- **dark** — фон \`accent\`, текст \`canvas\`, приглушений текст \`line\`, кружок \`canvas\` зі стрілкою \`ink\`. На сторінці така картка одна.

**Стани**

- **hover / focus** — світла картка заливається \`accent\`: чорний кружок під кнопкою-стрілкою розростається на всю картку (0,7 с, крива \`ease-soft\`) і стає як темна: текст \`canvas\`, приглушений текст \`line\`, кружок \`canvas\` зі стрілкою \`ink\`. Кружок трохи збільшується, стрілка вирівнюється з діагоналі. Темна картка не змінює кольору. Фокус: контур \`accent\` з відступом 4.
- **На сенсорному екрані** картка від дотику не змінюється: інакше під час гортання здавалося б, що її вибрано.
- **натискання** (миша) — кружок зі стрілкою стискається до 95% і стає \`line\`; з вимкненими анімаціями — лише колір.
- **розміри** — від \`desk\` (1024px) картка має пропорцію \`aspect-cover\` і відступи 8; вужче — висоту за вмістом і відступи 6.

**Токени:** кольори \`canvas\`, \`accent\`, \`ink\`, \`ink-muted\`, \`line\`; текст \`text-card\` (назва), \`text-body\` (для кого), \`text-label\` (номер), \`text-caption\` (категорія й факти); радіуси \`rounded-card\`, \`rounded-control\` (кружок); пропорція \`aspect-cover\`; криві \`ease-spring\` і \`ease-soft\`; відступи 2, 3, 4, 6, 8.

**Коли використовувати.** У блоці «Пакети» для форматів роботи та картки «Не знаю, що обрати».

**Коли ні.** Для кейсів (для них \`CaseCard\` з обкладинкою). Не кладіть у картку кнопки чи інші посилання: вся картка вже посилання.

**Як брати в код**

\`\`\`tsx
import { PackageCard } from "@/components/PackageCard/PackageCard";

<PackageCard
  number="01"
  category="Одна сторінка"
  title="Лендінг"
  description="Для одного продукту, запуску чи рекламної кампанії"
  facts={["1 сторінка", "1–2 тижні", "Figma"]}
  href="#contact"
/>
\`\`\`
`;

const meta = {
  title: "Components/PackageCard",
  component: PackageCard,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: description } },
  },
  decorators: [
    (Story) => (
      <div className="max-w-page p-4">
        <div className="grid gap-4 desk:grid-cols-3">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    tone: { control: "select", options: ["light", "dark"] },
    number: { control: "text" },
    category: { control: "text" },
    title: { control: "text" },
    description: { control: "text" },
    facts: { control: "object" },
    href: { control: "text" },
    image: { control: "select", options: Object.keys(images), mapping: images },
    dots: { control: "boolean" },
  },
  args: {
    tone: "light",
    number: "01",
    category: "Одна сторінка",
    title: "Лендінг",
    description: "Для одного продукту, запуску чи рекламної кампанії",
    facts: ["1 сторінка", "1–2 тижні", "Figma"],
    href: "#contact",
  },
} satisfies Meta<typeof PackageCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
