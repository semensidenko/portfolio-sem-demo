import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AboutCta } from "./AboutCta";

const description = `
**Що це.** Остання секція сторінки «Про мене» (якір \`#about-cta\`): над нею лінія \`line\`, підпис «04 / Контакти», заклик як заголовки блоків головної (\`text-section\`, великими літерами) й **Button** «Розповісти про проєкт», що веде на сторінку «Контакти». Повний опис сторінки — \`docs/about.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`id\` | якір секції; на сторінках кейсів — \`case-cta\` | \`about-cta\` |
| \`label\` | підпис з номером, як підписи блоків головної | «04 / Контакти» |
| \`title\` | заклик (h2) | «Розкажіть про свою задачу, і я запропоную, як її вирішити.» |
| \`buttonLabel\` | текст кнопки | «Розповісти про проєкт» |
| \`href\` | куди веде кнопка | \`/contact\` (англійською на сайті — \`/en/contact\`) |

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій (6 колонок): заклик у колонках 1–3, кнопка з 4-ї колонки по нижньому краю заклику.
- **вужче** — кнопка під закликом.

**Токени:** текст \`text-label\` (підпис), \`text-section\` (з \`uppercase\`); кольори \`ink\`, \`line\`; ширина \`max-w-page\`; відступ над і під секцією \`py-section\`; проміжки 8.

**Як брати в код**

\`\`\`tsx
<AboutCta title={t.aboutPage.cta.title} buttonLabel={t.aboutPage.cta.button} href={localePath(lang, "/contact")} />
\`\`\`
`;

const meta = {
  title: "Sections/AboutCta",
  component: AboutCta,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    id: { control: "text" },
    label: { control: "text" },
    title: { control: "text" },
    buttonLabel: { control: "text" },
    href: { control: "text" },
  },
} satisfies Meta<typeof AboutCta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
