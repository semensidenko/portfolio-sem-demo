import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DustWord } from "./DustWord";

const description = `
**Що це.** Велике слово з пилу: пилинки сіткою по формі літер, курсор розвіює їх, і вони збираються назад. Декоративне (\`aria-hidden\`). Стоїть у підвалі («sd.») і на сторінці 404, якщо пристрій не вміє WebGL.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`word\` | слово латиницею або цифрами | — |
| \`caption\` | менший підпис праворуч | без нього |
| \`tone\` | \`canvas\` (на чорному) або \`ink\` (на білому) | \`canvas\` |
| \`underPage\` | слово під «завісою» сторінки: рухається, лише коли його відкрито | \`false\` |
| \`className\` | пропорції полотна | \`aspect-hero\` |

**Стани.** Збирається при появі, розвіюється під курсором, засинає, коли пил осів. З вимкненими анімаціями нерухоме.

**Токени:** шрифт \`font-display\`; кольори \`canvas\`, \`ink\`.

**Коли ні.** Для тексту, який треба прочитати: скрінрідер цього слова не чує.

**Як брати в код**

\`\`\`tsx
<DustWord word="404" tone="ink" />
\`\`\`
`;

const meta = {
  title: "Components/DustWord",
  component: DustWord,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: { word: { control: "text" }, caption: { control: "text" }, tone: { control: "select", options: ["ink", "canvas"] }, className: { control: false } },
  args: { word: "404", tone: "ink" },
} satisfies Meta<typeof DustWord>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
