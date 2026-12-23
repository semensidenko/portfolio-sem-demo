import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import aethraOne from "@/assets/cases/aethra-one.webp";
import { uk } from "@/i18n/dictionaries/uk";
import { CaseIntro } from "./CaseIntro";

const description = `
**Що це.** Перша секція сторінки кейса (якір \`#case-intro\`): назва кейса (h1), роль, рік, формат, сфера, теги, обкладинка й короткий опис. Усі дані — з Keystatic. Повний опис сторінки — \`docs/work.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`title\` | назва кейса | — |
| \`role\`, \`year\`, \`format\`, \`sphere\` | роль, рік, формат і сфера; порожні не показуються | — |
| \`tags\` | теги таблетками | — |
| \`summary\` | короткий опис; без нього смуги «Про проєкт» немає | — |
| \`cover\` | обкладинка: \`src\`, \`width\`, \`height\`; без неї місце праворуч порожнє | — |
| \`coverAlt\` | опис обкладинки для скрінрідера | порожній |
| \`labels\` | підписи, розділ \`casePage.labels\` словника | українські |

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій: назва, під нею внизу факти й теги — у колонках 1–3, обкладинка — у колонках 4–6; під лінією підпис і опис з тих самих країв.
- **вужче** — одне під одним.

**Стани.** Назва виходить по словах, факти піднімаються знизу, обкладинка розкривається згори вниз (PageEnter); з вимкненими анімаціями лише проявляються.

**Токени:** текст \`text-section\` (назва, \`uppercase\`), \`text-label\` (підписи), \`text-heading\` (факти), \`text-body\` (теги), \`text-lead\` (опис); кольори \`ink\`, \`ink-muted\`, \`line\`; радіус \`rounded-card\`; ширина \`max-w-page\`; відступ над секцією \`pt-section\`; проміжки 2, 3, 8.

**Коли використовувати.** Лише вгорі сторінки кейса: у секції h1.

**Як брати в код** (\`src/app/(site)/[lang]/work/[slug]/page.tsx\`)

\`\`\`tsx
<CaseIntro title={work.title} role={work.role} year={work.year} tags={work.tags} format={work.format} sphere={work.sphere} summary={work.summary} cover={work.cover} coverAlt={work.coverAlt} labels={t.casePage.labels} />
\`\`\`
`;

const meta = {
  title: "Sections/CaseIntro",
  component: CaseIntro,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description } } },
  argTypes: {
    title: { control: "text" },
    role: { control: "text" },
    year: { control: "number" },
    tags: { control: "object" },
    format: { control: "text" },
    sphere: { control: "text" },
    summary: { control: "text" },
    cover: { control: "object" },
    coverAlt: { control: "text" },
    labels: { control: "object" },
  },
  args: {
    title: "AETHRA ONE",
    role: "UI/UX-дизайнер",
    year: 2026,
    tags: ["UI/UX", "Мінімалізм", "Автомобілі"],
    format: uk.cases.aethraOne.format,
    sphere: uk.cases.aethraOne.sphere,
    summary: uk.cases.aethraOne.description,
    cover: { src: aethraOne.src, width: aethraOne.width, height: aethraOne.height },
    coverAlt: uk.cases.aethraOne.alt,
  },
} satisfies Meta<typeof CaseIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
