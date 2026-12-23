import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AboutExperience } from "./AboutExperience";

const description = `
**Що це.** Секція «Досвід» сторінки «Про мене» (якір \`#about-experience\`): над нею лінія \`line\`, заголовок h2, текст і посилання **TextLink** на Behance (нова вкладка, примітка для скрінрідера). Повний опис сторінки — \`docs/about.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис з номером, як підписи блоків головної | «02 / Досвід» |
| \`title\` | заголовок h2 для скрінрідера (на екрані — підпис) | «Досвід» |
| \`body\` | текст | з \`aboutPage.experience.body\` |
| \`linkLabel\` | текст посилання | «Подивитися роботи на Behance» (стрілку навскіс додає компонент) |
| \`linkHref\` | адреса посилання | Behance (\`WORKS_HREF\`) |
| \`newTab\` | примітка для скрінрідера | «(відкриється в новій вкладці)» |

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій (6 колонок): заголовок у колонках 1–3, текст і посилання в колонках 4–6 (з того самого краю, що фото й біо першої секції).
- **вужче** — одне під одним.

**Токени:** текст \`text-label\` (підпис «02 / Досвід», \`uppercase\`, як підписи блоків головної; і в TextLink), \`text-body\` \`ink-muted\`; кольори \`ink\`, \`line\`; ширина \`max-w-page\`; відступ над секцією \`pt-section\`; проміжки 6, 8.

**Як брати в код**

\`\`\`tsx
<AboutExperience title={t.aboutPage.experience.title} body={t.aboutPage.experience.body} linkLabel={t.aboutPage.experience.link} newTab={t.footer.newTab} />
\`\`\`
`;

const meta = {
  title: "Sections/AboutExperience",
  component: AboutExperience,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    body: { control: "text" },
    linkLabel: { control: "text" },
    linkHref: { control: "text" },
    newTab: { control: "text" },
  },
} satisfies Meta<typeof AboutExperience>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
