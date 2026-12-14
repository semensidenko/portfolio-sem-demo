import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PreviewBar } from "./PreviewBar";

const description = `
**Що це.** Плашка режиму превʼю: видно, що на сторінці показано чернетки, і можна вийти. Закріплена внизу екрана.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`label\` | що це за режим | «Режим превʼю: видно чернетки» |
| \`exitLabel\` | текст кнопки | «Вийти з превʼю» |

**Стани.** Кнопка: наведення (\`line\`), фокус — контур \`canvas\`. У Storybook кнопка нікуди не веде: вихід працює лише на сайті.

**Токени:** тло \`accent\`, текст \`canvas\`, кнопка \`canvas\` з текстом \`ink\`; текст \`text-body\`, \`text-label\`; радіуси \`rounded-tag\`, \`rounded-control\`; проміжки 3, 4.

**Коли використовувати.** Один раз, у спільному layout сайту, і лише коли ввімкнено превʼю.

**Як брати в код**

\`\`\`tsx
const { isEnabled } = await draftMode();
{isEnabled && <PreviewBar label={t.preview.label} exitLabel={t.preview.exit} />}
\`\`\`
`;

const meta = {
  title: "Components/PreviewBar",
  component: PreviewBar,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen", docs: { description: { component: description }, story: { inline: false, iframeHeight: 160 } } },
  argTypes: { label: { control: "text" }, exitLabel: { control: "text" } },
} satisfies Meta<typeof PreviewBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
