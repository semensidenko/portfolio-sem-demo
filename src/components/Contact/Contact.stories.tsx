import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TRAP_FIELD, hasErrors, trimContactValues, validateContact } from "@/content/contact";
import type { ContactState } from "@/content/contact";
import { en } from "@/i18n/dictionaries/en";
import { uk } from "@/i18n/dictionaries/uk";
import { Contact } from "./Contact";

/**
 * Імітація серверної функції для Storybook: ті самі перевірки, що й на сервері,
 * затримка, щоб побачити стан «Надсилаю…», і успіх без надсилання листа.
 * Ім'я «Збій» імітує лист, що не надіслався.
 */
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

const languages = { uk: uk.contact, en: en.contact };

const description = `
**Що це.** Блок «Контакти» на головній (якір \`#contact\`): світле тло \`surface\`, праворуч фраза з виділеними словами (\`intro\`, слова між \`**\` — жирним) і великий заголовок \`text-poster\`, під ними форма заявки в колонці кейсів. На сайті заявка йде листом через Resend (серверна функція \`submitContact\`); тут — імітація, лист не надсилається.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`texts\` | тексти блоку й форми, розділ \`contact\` словника \`src/i18n/dictionaries\` | українські |
| \`action\` | серверна функція форми; на сайті \`submitContact\` з \`src/app/(site)/[lang]/contact-action.ts\`, тут — імітація з затримкою | — |
| \`privacyHref\` | адреса політики конфіденційності, рядок біля кнопки форми | \`/privacy\` |
| \`figure\` | фігура з пилу ліворуч: \`plane\` (літачок), \`envelope\` (конверт), \`bubble\` (бульбашка), \`pair\` (двоє), \`scroll\` (аркуш) | \`plane\` |
| \`pageHref\` | адреса сторінки «Контакти»; якщо задано, під формою рядок «Пошта, Telegram, Behance і Dribbble — на сторінці «Контакти»» (\`pageLead\`, \`pageLink\`; посилання всередині речення) | — |

**Поля:** ім'я (\`autoComplete="name"\`), пошта (\`type="email"\`, \`autoComplete="email"\`), повідомлення (\`multiline\`, до 1000 символів; під полем підказка, поки немає помилки). Усі — \`FormField\` з власними id \`contact-name\`, \`contact-email\`, \`contact-message\`. Плюс поле-пастка для ботів: приховане з екрана й від скрінрідерів, без Tab, \`autoComplete="off"\`.

**Стани**

- **поки людина друкує** — помилок немає. Форма має \`noValidate\`, без \`required\`.
- **після натискання з помилками** — над формою зведення (рамка \`danger\`, \`rounded-tag\`; заголовок і посилання на поля з помилками), фокус переходить на нього (\`tabIndex={-1}\`). Біля полів ті самі тексти й стан «помилка» \`FormField\` (\`aria-invalid\`, \`aria-describedby\`, прихований префікс «Помилка:»). Введене не стирається: поля керовані.
- **надсилання** — кнопка показує «Надсилаю…» і недоступна (\`aria-disabled\`); повторне натискання форму не надсилає — навіть дуже швидкий подвійний клік дає одну заявку (\`sendingRef\`).
- **рядок про час відповіді** (\`replyTime\`, «Відповім протягом доби.») — під кнопкою, над рядком про зобов'язання й дані.
- **збій** — лист не надіслався (немає ключа, помилка Resend): над формою повідомлення \`sendFailed\` (рамка \`danger\`) в області \`role="status"\`, форма лишається з усім введеним. Тут — введіть ім'я «Збій».
- **успіх** — форма зникає, у постійній області \`role="status"\` з'являється повідомлення.
- **сервер** повторює ті самі перевірки (пробіли на початку й у кінці не враховуються). Якщо заповнена пастка — відповідає як на успіх і нічого не робить.

**Розкладка:** від \`desk\` (1024px) сітка першого екрана (\`grid-cols-hero\`): праворуч у колонці кейсів одна лінія — підпис, заголовок, фраза й форма (ім'я й пошта в один ряд, кнопка праворуч); ліворуч (колонки 1–5) паперовий літачок з пилу. Вужче — усе одне під одним, без літачка.

**Фігура** (\`ContactFigure.tsx\`, декоративна, \`aria-hidden\`): об'ємна фігура з пилу — образ заявки. Коли блок з'являється, пил злітається з усього блоку й збирається у фігуру; вона пливе, гойдається й повертається за курсором. Тіні, згини й краї — густішим пилом. Курсор розносить пил, і він повертається. Варіанти (\`figure\`): **літачок**, що летить: хвиляста траєкторія з креном, слід позаду, пил «зустрічного повітря» й тінь унизу; **конверт**, клапан якого дихає й відкривається ширше, поки людина друкує, і з нього визирає лист; **бульбашка** з кульками «друкує…», що біжать швидше під час введення; **двоє** — кулі з ниткою, яка натягується й товщає, коли форма заповнюється; **аркуш**, що розгортається з трубки, поки блок прокручується. Після надсилання заявки (\`data-contact-state="sent"\` у формі) фігура готується (конверт закривається, бульбашка стискається, аркуш згортається) і відлітає праворуч угору, а на її місці збирається нова; кулі «двоє» натомість зливаються. Полотно на весь блок, центр — елемент \`data-matter-anchor\`; колір \`ink\`. Анімується, лише поки блок на екрані; з вимкненими анімаціями зібрана й нерухома.

**Токени:** кольори \`surface\` (тло), \`ink\`, \`ink-muted\`, \`danger\`; текст \`text-label\`, \`text-lead\` (фраза), \`text-poster\` (заголовок), \`text-body\`; радіус \`rounded-tag\` (зведення помилок); відступи \`py-section\`, 2, 3, 4, 6, 8; ширина \`max-w-page\`.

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
    figure: { control: "inline-radio", options: ["plane", "envelope", "bubble", "pair", "scroll"] },
    pageHref: { control: "text" },
  },
  args: {
    texts: uk.contact,
    action: mockAction,
    figure: "plane",
    pageHref: "/contact",
  },
} satisfies Meta<typeof Contact>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
