import type { ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FormField } from "./FormField";
import type { FormFieldInputProps, FormFieldProps } from "./FormField";

/** Аргументи історії: обидва варіанти поля в одній панелі Controls (перемикач `multiline`). */
type StoryArgs = Omit<FormFieldInputProps, "multiline"> & { multiline?: boolean; rows?: number };

const description = `
**Що це.** Поле форми, де велике слово саме є полем: назва стоїть на тонкій лінії (\`text-step\`), а коли поле активне чи заповнене, зменшується й піднімається над відповіддю. Для форми запиту на проєкт: ім'я, пошта (однорядкові) і повідомлення (багаторядкове, \`multiline\`).

**Параметри (пропси) і значення за замовчуванням**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | назва поля (обов'язкова) | — |
| \`multiline\` | багаторядкове поле (\`<textarea>\`) для повідомлення | \`false\` |
| \`rows\` | висота багаторядкового поля в рядках | \`4\` |
| \`type\` | тип однорядкового поля: \`text\`, \`email\`, \`tel\` тощо | \`text\` |
| \`id\` | id самого поля: на нього ведуть посилання зі зведення помилок над формою (\`href="#contact-email"\`) | створюється сам |
| \`autoComplete\` | підказка браузеру для автозаповнення: \`name\`, \`email\`, \`tel\`, \`off\` | — |
| \`defaultValue\` | початкове значення; непорожнє — стан «заповнене» | — |
| \`placeholder\` | приклад відповіді: видно в порожньому активному полі | — |
| \`error\` | поле з помилкою | \`false\` |
| \`errorMessage\` | текст помилки під полем | — |
| \`errorPrefix\` | прихований для очей префікс перед текстом помилки; скрінрідер читає «Помилка: …». Англійською — «Error:» | «Помилка:» |
| \`hint\` | підказка під полем («До 1000 символів»); поки є помилка, замість неї текст помилки. Зв'язана з полем через \`aria-describedby\` (id \`<id>-hint\`) | — |
| \`disabled\` | недоступне | \`false\` |
| \`name\`, \`required\`, \`onChange\` … | звичайні атрибути \`<input>\` / \`<textarea>\` | — |

**Варіанти**

- **однорядкове** (\`<input>\`) — відповідь \`text-step\`, на телефоні \`text-lead\`: довга пошта вміщується в рядок.
- **багаторядкове** (\`multiline\`, \`<textarea>\`) — відповідь дрібніша (\`text-heading\`, на телефоні \`text-lead\`), поле саме росте разом із текстом.

**Стани**

- **default** — слово \`ink-muted\`, лінія під ним \`ink-muted\`.
- **hover** — лінія темніє до \`ink\`.
- **focus** — слово зменшується й піднімається (0,45 с), лінія темніє й товщає зліва направо (\`accent\`). З вимкненими анімаціями — одразу.
- **заповнене** — назва мала над відповіддю, відповідь \`ink\`. Автозаповнення браузера не міняє тло (\`autofill-clear\`).
- **помилка** — лінія \`danger\`, над нею іконка й текст \`danger\` (\`text-caption\`). Поле отримує \`aria-invalid\`, текст помилки зв'язаний з полем через \`aria-describedby\` і має id \`<id поля>-error\`. Перед текстом стоїть візуально прихований префікс \`errorPrefix\`.
- **disabled** — лінія \`line\`, текст \`ink-muted\`. Не редагується й не потрапляє у фокус (атрибут \`disabled\`). Помилка в цьому стані не показується.

**Токени:** кольори \`line\`, \`ink\`, \`ink-muted\`, \`accent\`, \`danger\`; текст \`text-step\`, \`text-lead\`, \`text-heading\`, \`text-caption\`; відступи 4 і 8; рух \`ease-soft\`.

**Коли використовувати.** Для текстових відповідей у формі: ім'я, контакт, телефон — однорядкове; опис задачі — \`multiline\`. Назва поля ніколи не зникає.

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
