import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { getWorks } from "@/content/cases";
import { en } from "@/i18n/dictionaries/en";
import { uk } from "@/i18n/dictionaries/uk";
import { Works } from "./Works";

const languages = { uk: getWorks(uk), en: getWorks(en) };

const description = `
**Що це.** Блок «Роботи» на головній (якір \`#works\`): підпис «01 / Роботи», заголовок і текст (як у «Пакетах»), а під ними анімація «хвиля назв». Сцена прилипає до екрана; під час прокрутки ліворуч назви кейсів пливуть угору, праворуч назустріч, униз, — формат і сфера дрібно та опис кейса (що це за проєкт і що зроблено). Рядки, далекі від центру, відходять убік і бліднуть. У центрі — картинка кейса, чия назва зараз посередині; у кейса з полем \`sequence\` (FWD) — анімація з кадрів \`public/works/fwd\`, яку гортає прокрутка (кадр показано повністю, смуги — колір тла). Карусель першого екрана — тизер, а цей блок — розповідь про кейси. Прийом — з розбору Dual-Wave Text на Codrops (січень 2026).

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис над заголовком | «01 / Роботи» |
| \`title\` | заголовок | «Роботи» |
| \`body\` | текст праворуч від заголовка | три сфери |
| \`items\` | кейси: назва, формат, сфера, опис кейса, картинка, опис картинки; на сайті — \`getWorks(dict)\` з \`src/content/cases.ts\` | три кейси українською |

**Розкладка**

- **від \`desk\` (1024px)** — три колонки: назви ліворуч, картинка \`aspect-cover\` (2/3 колонки) по центру, праворуч формат, сфера й опис.
- **вужче** — картинка (3/4 ширини) вгорі, під нею опис поточного кейса, ще нижче назви по центру.
- **вимкнені анімації** (\`prefers-reduced-motion\`) — замість хвилі звичайний список: картинка, назва, формат і сфера, опис; від \`desk\` три в ряд.

**Доступність.** Хвиля декоративна (\`aria-hidden\`); скрінрідер читає список кейсів із назвами, форматами й описами картинок (\`alt\`).

**Токени:** чорне тло \`bg-accent\`, текст \`canvas\`, другорядний текст \`line\` (\`ink-muted\` на чорному не читається); текст \`text-label\`, \`text-section\`, \`text-card\` (назви в хвилі), \`text-heading\`, \`text-body\`; пропорція \`aspect-cover\`; відступи \`pt-section\`, \`pt-header\`, 3, 4, 6, 8; ширина \`max-w-page\`.

**Коли використовувати.** Один раз на головній, після першого екрана.

**Як брати в код**

\`\`\`tsx
import { Works } from "@/components/Works/Works";
import { getWorks } from "@/content/cases";

<Works label={t.works.label} title={t.works.title} body={t.works.body} items={getWorks(t)} />
\`\`\`

Прокрутіть історію, щоб побачити хвилю.
`;

const meta = {
  title: "Components/Works",
  component: Works,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    body: { control: "text" },
    items: { control: "select", options: Object.keys(languages), mapping: languages },
  },
  args: { items: languages.uk },
} satisfies Meta<typeof Works>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
