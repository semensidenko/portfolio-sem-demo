import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TRAP_FIELD, hasErrors, trimContactValues, validateContact } from "@/content/contact";
import type { ContactState } from "@/content/contact";
import { en } from "@/i18n/dictionaries/en";
import { uk } from "@/i18n/dictionaries/uk";
import { ContactPage } from "./ContactPage";

/** Імітація серверної функції, як в історії Contact: ті самі перевірки, лист не надсилається. */
async function mockAction(prev: ContactState, formData: FormData): Promise<ContactState> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const text = (key: string) => String(formData.get(key) ?? "");
  if (text(TRAP_FIELD).trim()) return { ...prev, status: "success", errors: {} };
  const values = trimContactValues({ name: text("name"), email: text("email"), message: text("message") });
  const errors = validateContact(values);
  if (hasErrors(errors)) return { status: "error", values, errors, attempt: prev.attempt + 1 };
  if (values.name === "Збій") return { status: "failed", values, errors: {}, attempt: prev.attempt };
  return { status: "success", values, errors: {}, attempt: prev.attempt };
}

const languages = {
  uk: { texts: uk.contactPage, formTexts: uk.contact },
  en: { texts: en.contactPage, formTexts: en.contact },
};

const description = `
**Що це.** Вміст сторінки «Контакти» (\`/contact\`, англійською \`/en/contact\`) — три секції зверху вниз. Шапка й підвал — спільні з layout.tsx, у цю історію не входять. Повний опис — \`docs/contact.md\`.

1. **\`#contact-intro\`** — заголовок «Контакти» (\`text-poster\`, h1) і підзаголовок (\`text-lead\`, \`ink-muted\`) на всю ширину контенту.
2. **\`#contact-channels\`** — **ContactChannels** між лініями \`line\`: пошта (\`mailto:\`), «Скопіювати пошту», LinkedIn, Behance, Dribbble, Telegram.
3. **\`#contact-form\`** — заголовок «Або напишіть тут» і та сама форма заявки, що на головній (**ContactForm**, без змін). На цю секцію веде кнопка «Розповісти про проєкт» у шапці.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`texts\` | тексти сторінки, розділ \`contactPage\` словника | українські |
| \`formTexts\` | тексти форми, розділ \`contact\` словника | українські |
| \`email\` | пошта | з \`footer.email\` |
| \`newTab\` | примітка «відкриється в новій вкладці» | українська |
| \`action\` | серверна функція форми; на сайті \`submitContact\`, тут — імітація (ім'я «Збій» імітує збій) | — |
| \`privacyHref\` | адреса політики конфіденційності, рядок біля кнопки форми | \`/privacy\` |

**Ширина**

| Ширина | Поведінка |
| --- | --- |
| 1440 і 1024 | Канали в рядок; «Або напишіть тут» ліворуч, форма праворуч (дві колонки, \`lg\`). |
| 768 і 375 | Канали одне під одним, кнопка копіювання на всю ширину; заголовок над формою. |

**Токени:** кольори \`ink\`, \`ink-muted\`, \`line\`; текст \`text-poster\`, \`text-lead\`, \`text-heading\`; ширина \`max-w-page\`; відступи \`py-section\`, 4, 8, 7.5 (30px полів від 1024px, як у першого екрана).

**Як брати в код** (\`src/app/(site)/[lang]/contact/page.tsx\`)

\`\`\`tsx
<ContactPage texts={t.contactPage} formTexts={t.contact} email={t.footer.email} newTab={t.footer.newTab} action={submitContact} />
\`\`\`
`;

const meta = {
  title: "Components/ContactPage",
  component: ContactPage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    texts: { control: false },
    formTexts: { control: false },
    action: { control: false },
    email: { control: "text" },
    newTab: { control: false },
  },
  args: {
    action: mockAction,
  },
} satisfies Meta<typeof ContactPage>;

export default meta;
type Story = StoryObj<typeof meta & { args: { lang?: keyof typeof languages } }>;

/** Мову можна перемкнути в Controls (`lang`). */
export const Playground: Story = {
  argTypes: { lang: { control: "inline-radio", options: ["uk", "en"] } } as never,
  args: { lang: "uk" } as never,
  render: ({ lang = "uk", ...args }: { lang?: keyof typeof languages } & React.ComponentProps<typeof ContactPage>) => (
    <ContactPage {...args} {...languages[lang]} />
  ),
};
