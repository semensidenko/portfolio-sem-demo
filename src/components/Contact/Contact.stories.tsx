import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TRAP_FIELD, hasErrors, trimContactValues, validateContact } from "@/content/contact";
import type { ContactState } from "@/content/contact";
import { en } from "@/i18n/dictionaries/en";
import { uk } from "@/i18n/dictionaries/uk";
import { Contact } from "./Contact";

/**
 * Імітація серверної функції для Storybook: ті самі перевірки, що й на сервері,
 * затримка, щоб побачити стан «Надсилаю…», і успіх без надсилання листа.
 */
async function mockAction(prev: ContactState, formData: FormData): Promise<ContactState> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const text = (key: string) => String(formData.get(key) ?? "");
  if (text(TRAP_FIELD).trim()) return { ...prev, status: "success", errors: {} };
  const values = trimContactValues({ name: text("name"), email: text("email"), message: text("message") });
  const errors = validateContact(values);
  if (hasErrors(errors)) return { status: "error", values, errors, attempt: prev.attempt + 1 };
  return { status: "success", values, errors: {}, attempt: prev.attempt };
}

const languages = { uk: uk.contact, en: en.contact };

const description = `
**Що це.** Блок «Контакти» на головній (якір \`#contact\`): світле тло \`surface\`, ліворуч шість кроків роботи дрібним шрифтом (\`steps\` у словнику), праворуч фраза з виділеними словами (\`intro\`, слова між \`**\` — жирним) і великий заголовок \`text-poster\`, під ними форма заявки в колонці кейсів. Поки форма лише перевіряє поля й показує успіх; лист не надсилається.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`texts\` | тексти блоку й форми, розділ \`contact\` словника \`src/i18n/dictionaries\` | українські |
| \`action\` | серверна функція форми; на сайті \`submitContact\` з \`src/app/[lang]/contact-action.ts\`, тут — імітація з затримкою | — |

**Поля:** ім'я (\`autoComplete="name"\`), пошта (\`type="email"\`, \`autoComplete="email"\`), повідомлення (\`multiline\`, до 1000 символів; під полем підказка, поки немає помилки). Усі — \`FormField\` з власними id \`contact-name\`, \`contact-email\`, \`contact-message\`. Плюс поле-пастка для ботів: приховане з екрана й від скрінрідерів, без Tab, \`autoComplete="off"\`.

**Стани**

- **поки людина друкує** — помилок немає. Форма має \`noValidate\`, без \`required\`.
- **після натискання з помилками** — над формою зведення (рамка \`danger\`, \`rounded-tag\`; заголовок і посилання на поля з помилками), фокус переходить на нього (\`tabIndex={-1}\`). Біля полів ті самі тексти й стан «помилка» \`FormField\` (\`aria-invalid\`, \`aria-describedby\`, прихований префікс «Помилка:»). Введене не стирається: поля керовані.
- **надсилання** — кнопка показує «Надсилаю…» і недоступна (\`aria-disabled\`); повторне натискання форму не надсилає.
- **успіх** — форма зникає, у постійній області \`role="status"\` з'являється повідомлення.
- **сервер** повторює ті самі перевірки (пробіли на початку й у кінці не враховуються). Якщо заповнена пастка — відповідає як на успіх і нічого не робить.

**Розкладка:** від \`desk\` (1100px) сітка першого екрана (\`grid-cols-hero\`): праворуч у колонці кейсів одна лінія — підпис, заголовок, фраза й форма (ім'я й пошта в один ряд, кнопка праворуч); ліворуч кроки — дві колонки по три слова на всю висоту блоку: перша пара на рівні підпису, остання на рівні кнопки. Вужче — усе одне під одним, кроки внизу.

**Токени:** кольори \`surface\` (тло), \`ink\`, \`ink-muted\`, \`danger\`; текст \`text-label\`, \`text-lead\` (фраза), \`text-poster\` (заголовок), \`text-caption\` (кроки), \`text-body\`; радіус \`rounded-tag\` (зведення помилок); відступи \`py-section\`, 2, 3, 4, 6, 8; ширина \`max-w-page\`.

**Коли використовувати.** Один раз на головній, наприкінці.

**Як брати в код**

\`\`\`tsx
import { Contact } from "@/components/Contact/Contact";
import { submitContact } from "./contact-action";

<Contact texts={t.contact} action={submitContact} />
\`\`\`
`;

const meta = {
  title: "Components/Contact",
  component: Contact,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    texts: { control: "select", options: Object.keys(languages), mapping: languages },
    action: { control: false },
  },
  args: {
    texts: uk.contact,
    action: mockAction,
  },
} satisfies Meta<typeof Contact>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
