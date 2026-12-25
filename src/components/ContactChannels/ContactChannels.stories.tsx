import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ContactChannels } from "./ContactChannels";

const description = `
**Що це.** Канали зв'язку на сторінці «Контакти» (секція \`#contact-channels\`): пошта великим текстом (клік відкриває поштову програму, \`mailto:\`), кнопка «Скопіювати пошту» і канали LinkedIn, Behance, Dribbble, Telegram з іконками в кружках.

**Параметри (пропси) і значення за замовчуванням**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`email\` | адреса пошти | з \`footer.email\` |
| \`emailLabel\` | підпис над поштою | «Пошта» |
| \`copyLabel\` / \`copiedLabel\` | текст кнопки до й після копіювання | «Скопіювати пошту» / «Пошту скопійовано» |
| \`channels\` | список \`{ label, value, href, icon }\`, \`icon\`: \`linkedin\`, \`behance\`, \`dribbble\`, \`telegram\` | з \`contactPage.channels\` |
| \`newTab\` | примітка для скрінрідера | «(відкриється в новій вкладці)» |

**Стани й поведінка**

- **Пошта** — \`text-heading\`, колір \`ink\`, посилання: клік відкриває поштову програму (\`mailto:\`); без підкреслення.
- **Кнопка копіювання** — таблетка \`rounded-control\` з межею \`ink-muted\`, менша (поля 16 й 8px), текст \`text-label\` жирним, звичайними літерами (не капсом); пошта, кнопка й канали від 1024px — на одній лінії по центру, підпис «Пошта» над рядком; при наведенні й фокусі заливається чорним \`accent\`, текст стає \`canvas\`, як кружки каналів; при натисканні і вона, і кружки сіріють до \`ink-muted\`. Після натискання на 2 с показує «Пошту скопійовано», а скрінрідер чує те саме (\`aria-live\`). Якщо копіювання недоступне, відкривається пошта. Довга адреса переноситься, а не виходить за екран.
- **Канали** — кружок з іконкою (межа \`ink-muted\`, при наведенні й фокусі кружок заливається чорним \`accent\`, іконка стає \`canvas\`) і назва каналу (адреса чи нік не показуються). Відкриваються в новій вкладці, для скрінрідера — примітка про це. Канал з порожнім \`href\` не показується (так зараз з LinkedIn, поки немає адреси профілю).
- **Фокус** (Tab) — контур \`accent\` з відступом 4.

**Ширина**

- **від 1024px** (\`lg\`) — усе в один рядок: пошта, кнопка, канали праворуч.
- **вужче** — одне під одним, кнопка на всю ширину.

**Поле натискання:** пошта-посилання — не нижче 24px (утиліта \`tap-target\`). Від \`desk\` усе в rem зменшується з шириною екрана, тому мінімум задано в пікселях.

**Токени:** кольори \`ink\`, \`ink-muted\`, \`surface\`, \`accent\`; текст \`text-heading\`, \`text-label\`, \`text-caption\`; радіус \`rounded-control\`; відступи 2, 3, 4, 6, 8.

**Коли використовувати.** На сторінці «Контакти».

**Коли ні.** У підвалі (там свій компонент CopyEmail і канали лише іконками).

**Як брати в код**

\`\`\`tsx
import { ContactChannels } from "@/components/ContactChannels/ContactChannels";

<ContactChannels email={t.footer.email} channels={t.contactPage.channels} />
\`\`\`

Перевірити телефон: кнопка **Viewport** (іконка монітора) у верхній панелі Storybook.
`;

const meta = {
  title: "Components/ContactChannels",
  component: ContactChannels,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: description } },
  },
  decorators: [
    (Story) => (
      <div className="max-w-page p-4">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    email: { control: "text" },
    emailLabel: { control: "text" },
    copyLabel: { control: "text" },
    copiedLabel: { control: "text" },
    newTab: { control: "text" },
    channels: { control: "object" },
  },
} satisfies Meta<typeof ContactChannels>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
