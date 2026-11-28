import type { ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FormField } from "./FormField";
import type { FormFieldInputProps, FormFieldProps } from "./FormField";

/** Аргументи історії: обидва варіанти поля в одній панелі Controls (перемикач `multiline`). */
type StoryArgs = Omit<FormFieldInputProps, "multiline"> & { multiline?: boolean; rows?: number };

const description = `
**Що це.** Поле форми з підписом над ним. Для форми запиту на проєкт: «Як до вас звертатися», «Як з вами зв'язатися» (однорядкові) і «Повідомлення» (багаторядкове, \`multiline\`).

**Параметри (пропси) і значення за замовчуванням**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | підпис над полем (обов'язковий) | — |
| \`multiline\` | багаторядкове поле (\`<textarea>\`) для повідомлення | \`false\` |
| \`rows\` | висота багаторядкового поля в рядках | \`4\` |
| \`type\` | тип однорядкового поля: \`text\`, \`email\`, \`tel\` тощо | \`text\` |
| \`id\` | id самого поля: на нього ведуть посилання зі зведення помилок над формою (\`href="#contact-email"\`) | створюється сам |
| \`autoComplete\` | підказка браузеру для автозаповнення: \`name\`, \`email\`, \`tel\`, \`off\` | — |
| \`defaultValue\` | початкове значення; непорожнє — стан «заповнене» | — |
| \`placeholder\` | підказка в порожньому полі | — |
| \`error\` | поле з помилкою | \`false\` |
| \`errorMessage\` | текст помилки під полем | — |
| \`errorPrefix\` | прихований для очей префікс перед текстом помилки; скрінрідер читає «Помилка: …». Англійською — «Error:» | «Помилка:» |
| \`hint\` | підказка під полем («До 1000 символів»); поки є помилка, замість неї текст помилки. Зв'язана з полем через \`aria-describedby\` (id \`<id>-hint\`) | — |
| \`disabled\` | недоступне | \`false\` |
| \`name\`, \`required\`, \`onChange\` … | звичайні атрибути \`<input>\` / \`<textarea>\` | — |

**Варіанти**

- **однорядкове** (\`<input>\`) — таблетка \`rounded-control\`.
- **багаторядкове** (\`multiline\`, \`<textarea>\`) — ті самі кольори й відступи, кути \`rounded-tag\` (таблетка на кілька рядків виглядала б як капсула), розтягується лише вниз.

**Стани**

- **default** — фон \`canvas\`, межа \`ink-muted\` (9,59:1 до \`canvas\`), підказка \`ink-muted\` (9,59:1), підпис \`ink\` (21:1).
- **hover** — межа \`ink\` (21:1).
- **focus** — контур \`accent\` товщиною 2 з відступом 2 від поля (21:1). Показується і при кліку, і з клавіатури.
- **заповнене** — значення текстом \`ink\` (21:1).
- **помилка** — межа \`danger\`, контур фокусу \`danger\`, під полем іконка й текст \`danger\` (\`text-caption\`, 5,62:1). Поле отримує \`aria-invalid\`, текст помилки зв'язаний з полем через \`aria-describedby\` і має id \`<id поля>-error\`. Перед текстом стоїть візуально прихований префікс \`errorPrefix\`.
- **disabled** — фон \`surface\`, межа \`line\`, текст і підпис \`ink-muted\` (8,72:1 на \`surface\`). Не редагується й не потрапляє у фокус (атрибут \`disabled\`). Помилка в цьому стані не показується.

**Токени:** кольори \`canvas\`, \`surface\`, \`line\`, \`ink\`, \`ink-muted\`, \`accent\`, \`danger\`; текст \`text-body\` (підпис і значення), \`text-caption\` (помилка); радіуси \`rounded-control\` (однорядкове), \`rounded-tag\` (багаторядкове); відступи 2 (між підписом, полем і помилкою), 3 і 6 (всередині поля).

**Коли використовувати.** Для текстових відповідей у формі: ім'я, контакт, телефон — однорядкове; опис задачі — \`multiline\`. Підпис завжди над полем.

**Коли ні.** Для вибору з кількох варіантів («лендінг, сайт або не знаю» — це перемикачі), для пошуку. Не використовуйте \`placeholder\` замість підпису. Не показуйте помилку, поки людина ще не закінчила вводити. Тексти (\`label\`, \`errorMessage\`, \`errorPrefix\`) беріть зі словника мови, а не вписуйте в компонент.

**Як брати в код**

\`\`\`tsx
import { FormField } from "@/components/FormField/FormField";

<FormField id="contact-name" label="Як до вас звертатися" name="name" autoComplete="name" required />
<FormField
  id="contact-email"
  label="Як з вами зв'язатися"
  name="contact"
  autoComplete="email"
  error={!contactValid}
  errorMessage="Вкажіть email, телефон або нік у Telegram"
/>
<FormField id="contact-message" label="Повідомлення" name="message" multiline rows={5} />

{/* Зведення помилок над формою: посилання переводить фокус на поле. */}
<a href="#contact-email">Вкажіть email, телефон або нік у Telegram</a>
\`\`\`
`;

const meta = {
  title: "Components/FormField",
  component: FormField as ComponentType<StoryArgs>,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: description } },
  },
  argTypes: {
    multiline: { control: "boolean", description: "Багаторядкове поле для повідомлення." },
    rows: { control: { type: "number", min: 2, max: 12 }, if: { arg: "multiline" } },
    type: { control: "select", options: ["text", "email", "tel"], if: { arg: "multiline", truthy: false } },
    defaultValue: { control: "text", description: "Значення поля. Непорожнє — стан «заповнене»." },
    error: { control: "boolean" },
    errorMessage: { control: "text" },
    errorPrefix: { control: "text" },
    hint: { control: "text" },
    disabled: { control: "boolean" },
    label: { control: "text" },
    placeholder: { control: "text" },
    id: { control: "text" },
    autoComplete: { control: "select", options: ["off", "name", "email", "tel"] },
  },
  args: {
    label: "Як з вами зв'язатися",
    multiline: false,
    rows: 4,
    defaultValue: "",
    placeholder: "name@mail.com або @nickname",
    error: false,
    errorMessage: "Вкажіть email, телефон або нік у Telegram",
    errorPrefix: "Помилка:",
    disabled: false,
    type: "text",
    id: "contact-email",
    autoComplete: "email",
  },
  // key змушує поле перемалюватися, коли значення чи варіант змінюють у Controls.
  render: (args) => <FormField key={`${args.multiline}-${args.defaultValue}`} {...(args as FormFieldProps)} />,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
