import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AboutIntro } from "./AboutIntro";

const description = `
**Що це.** Перша секція сторінки «Про мене» (\`/about\`, якір \`#about-intro\`). Композиція за референсом, у стилі головної (ті самі токени, що в блоках «Пакети» й «Про мене»): великий заголовок угорі ліворуч, ролі дрібно вгорі праворуч, нижче з повітрям невелике фото, під ним тонка лінія через усю ширину, а під лінією — підпис ліворуч і біо двома вузькими колонками від краю фото. Повний опис сторінки — \`docs/about.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`title\` | заголовок h1 | «Дизайн, що працює на ваш бізнес» |
| \`roles\` | ролі вгорі праворуч | «UI/UX-дизайнер», «Проєктна робота» |
| \`label\` | підпис з номером під лінією ліворуч, як підписи блоків головної | «01 / Про мене» |
| \`bio\` | біо: дві частини, кожна — своя колонка; слова між \`**\` — основні тези кольором \`ink\` (решта \`ink-muted\`) | з \`aboutPage.bio\` |
| \`photo\` | фото (\`StaticImageData\`) | портрет з першого екрана (\`src/assets/portrait.png\`) |
| \`photoAlt\` | опис фото для скрінрідера | «Семен Сіденко» |

**Ширина**

Спільна сітка секцій (\`sectionGrid\` у \`sections/layout.ts\`): 2 колонки, від 481px — 4, від 1024px — 6; ролі, підпис і біо стоять на її лініях (вкладені ряди — \`grid-cols-subgrid\`).

- **від 1024px** (\`desk\`) — заголовок у колонках 1–3, ролі в 5-й і 6-й; фото в 4-й колонці з відступом \`mt-section\`; під лінією підпис у колонках 1–3, біо в 4-й і 5-й.
- **від 481px** (\`phone\`) — фото в 3-й колонці, біо двома колонками по дві.
- **вужче** — фото в правій колонці, біо одне під одним.

**Поява.** Ролі й заголовок по словах виходять по черзі (PageEnter), лінія й біо — слідом (ScrollReveal). Фото збирається з пилу (DustPortrait): пил злітається з простору навколо лише в обрис людини (густіше там, де фото темніше; рамку пил не малює), і поки він осідає, крізь нього плавно (0,9 с) проступає саме фото із сірим тлом, а пил тане. З вимкненими анімаціями тексти й фото лише проявляються; якщо скрипт не спрацював, фото з'являється за 3 с.

**Токени:** текст \`text-section\` (заголовок, \`uppercase\`, як заголовки блоків головної; не ширший за колонки до фото), \`text-label\` (ролі й підпис, \`uppercase\`), \`text-body\` \`ink-muted\` (біо); кольори \`ink\`, \`ink-muted\`, \`line\`; пропорція \`aspect-portrait\`; фото — як на першому екрані головної: рамка \`bg-line\`, те саме кадрування, без нахилу; радіус \`rounded-card\`; ширина \`max-w-page\`; відступ над секцією \`pt-section\`; проміжки 2, 3, 6, 8.

**Як брати в код** (\`src/app/(site)/[lang]/about/page.tsx\`)

\`\`\`tsx
<AboutIntro title={t.aboutPage.title} roles={t.aboutPage.roles} label={t.aboutPage.label} bio={t.aboutPage.bio} photoAlt={t.aboutPage.photoAlt} />
\`\`\`
`;

const meta = {
  title: "Sections/AboutIntro",
  component: AboutIntro,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    title: { control: "text" },
    roles: { control: "object" },
    label: { control: "text" },
    bio: { control: "object" },
    photo: { control: false },
    photoAlt: { control: "text" },
  },
} satisfies Meta<typeof AboutIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
