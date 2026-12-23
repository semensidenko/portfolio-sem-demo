import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Image from "next/image";
import cover from "@/assets/cases/nordic-frame.webp";
import { Button } from "../Button/Button";
import { RevealWords } from "../Reveal/RevealWords";
import { PageEnter } from "./PageEnter";

const description = `
**Що це.** Вихід першого екрана: коли сторінка відкривається, елементи з'являються по черзі — мітка, заголовок по словах, текст, кнопки, фото згори вниз. Увесь вихід — до 1,5 с. Анімація на GSAP.

Ставиться замість \`<section>\` першого екрана й приймає ті самі атрибути. Усе, що нижче на сторінці, з'являється через Reveal.

**Що позначаємо всередині (атрибут \`data-enter\`)**

| Значення | Що відбувається | Старт, с |
| --- | --- | --- |
| \`label\` | мітка піднімається знизу | 0 |
| \`title\` | заголовок по словах (ставить \`<RevealWords enter>\`) | 0,08 |
| \`text\` | текст піднімається знизу | 0,32 |
| \`photo\` | фото розкривається згори вниз | 0,4 |
| \`action\` | кнопка або посилання піднімається знизу | 0,46 |

**Стани (\`data-entered\` на секції).** Немає — чекає; \`run\` — іде вихід; \`done\` — звичайний вигляд. Після виходу анімація прибирає за собою всі стилі.

**Доступність.** Якщо в системі вимкнено анімації, елементи по черзі проявляються без зсуву; без скриптів усе видно одразу. Скрінрідер читає заголовок цілим текстом.

**Токени:** криві \`soft\` і \`glide\` (ті самі, що \`ease-soft\` і \`ease-glide\`).

**Коли використовувати.** Один раз на сторінку, для першого екрана.

**Коли ні.** Для блоків нижче — там Reveal. Не ставте \`data-enter\` разом із \`data-reveal\` чи \`data-parallax\` на один елемент і на саму кнопку: позначайте обгортку.

**Як брати в код**

\`\`\`tsx
<PageEnter id="work-intro" className="…">
  <p data-enter="label">…</p>
  <h1><RevealWords enter text={title} /></h1>
  <p data-enter="text">…</p>
  <div data-enter="action"><Button href="/contact">…</Button></div>
  <div data-enter="photo"><Image … /></div>
</PageEnter>
\`\`\`

Змініть будь-який перемикач, щоб програти вихід знову.
`;

interface Args {
  label: string;
  title: string;
  text: string;
  action: string;
  photo: boolean;
}

const meta = {
  title: "Components/PageEnter",
  tags: ["autodocs"],
  parameters: { docs: { description: { component: description } } },
  argTypes: {
    label: { control: "text" },
    title: { control: "text" },
    text: { control: "text" },
    action: { control: "text" },
    photo: { control: "boolean" },
  },
  args: {
    label: "01 / Роботи",
    title: "Дизайн, що працює на ваш бізнес",
    text: "Лендінги й багатосторінкові сайти для різних сфер.",
    action: "Розповісти про проєкт",
    photo: true,
  },
  render: (args) => (
    // Новий key — новий запуск: зміна перемикача програє вихід знову.
    <PageEnter key={JSON.stringify(args)} className="grid gap-6 text-ink phone:grid-cols-2">
      <div className="flex flex-col items-start gap-6">
        <p data-enter="label" className="text-label text-ink-muted uppercase">
          {args.label}
        </p>
        <h1 className="text-section uppercase">
          <RevealWords enter text={args.title} />
        </h1>
        <p data-enter="text" className="text-lead">
          {args.text}
        </p>
        <div data-enter="action">
          <Button href="#contact">{args.action}</Button>
        </div>
      </div>
      {args.photo && (
        <div data-enter="photo" className="relative aspect-cover overflow-hidden rounded-card bg-line">
          <Image src={cover} alt="Nordic Frame — сайт архітектурного бренду" fill sizes="50vw" className="object-cover" />
        </div>
      )}
    </PageEnter>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
