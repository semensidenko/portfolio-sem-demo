import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AboutCta } from "./AboutCta";

const description = `
**Що це.** Остання секція сторінки «Про мене» (якір \`#about-cta\`): над нею лінія \`line\`, підпис «05 / Контакти», коротке запитання (\`text-poster\`, великими літерами), пояснення праворуч (\`text-lead\`, від 1024px \`text-heading\`) й **Button** «Розповісти про проєкт», що веде на сторінку «Контакти». Повний опис сторінки — \`docs/about.md\`.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`id\` | якір секції; на сторінках кейсів — \`case-cta\` | \`about-cta\` |
| \`label\` | підпис з номером, як підписи блоків головної | «05 / Контакти» |
| \`title\` | коротке запитання (h2) | «Маєте задачу?» |
| \`body\` | пояснення праворуч | «Розкажіть про неї, і я запропоную, як її вирішити.» |
| \`replyTime\` | коли чекати відповіді, сірим після пояснення (текст форми) | «Відповім протягом доби.» |
| \`buttonLabel\` | текст кнопки | «Розповісти про проєкт» |
| \`href\` | куди веде кнопка | \`/contact\` (англійською на сайті — \`/en/contact\`) |

**Ширина**

- **від 1024px** (\`desk\`) — на спільній сітці секцій (6 колонок): запитання в колонках 1–3; з 4-ї колонки пояснення (вгорі) і кнопка (по нижньому краю запитання).
- **вужче** — запитання, пояснення й кнопка одне під одним.

**Токени:** текст \`text-label\` (підпис), \`text-poster\` (з \`uppercase\`), \`text-lead\`; кольори \`ink\`, \`ink-muted\`, \`line\`; ширина \`max-w-page\`; відступ над і під секцією \`py-section\`; проміжки 8.

**Як брати в код**

\`\`\`tsx
<AboutCta title={t.aboutPage.cta.title} body={t.aboutPage.cta.body} replyTime={t.contact.replyTime} buttonLabel={t.aboutPage.cta.button} href={localePath(lang, "/contact")} />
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
    body: { control: "text" },
    replyTime: { control: "text" },
    buttonLabel: { control: "text" },
    href: { control: "text" },
  },
} satisfies Meta<typeof AboutCta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
