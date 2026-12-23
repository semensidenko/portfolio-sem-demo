import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Image from "next/image";
import cover from "@/assets/cases/nordic-frame.webp";
import { RevealWords } from "./RevealWords";
import { ScrollReveal } from "./ScrollReveal";

const description = `
**Що це.** Поява блоків при прокрутці на всіх сторінках сайту: заголовки складаються по словах, лінії малюються зліва направо, рядки списків і картки виходять по черзі, фото розкриваються знизу й трохи рухаються за прокруткою. Кожен елемент з'являється один раз; поява триває 0,6–0,8 с. Після «Назад» і «Вперед» усе одразу на місці, без повтору.

Складається з двох частин:

- **ScrollReveal** — скрипт без вигляду. Стоїть у кінці кожної сторінки (\`page.tsx\`), щоб запускатися вже після гідратації її вмісту. Стежить за елементами з атрибутом \`data-reveal\` і запускає їхню появу, коли їхній верх піднявся над нижнім краєм екрана на 12% висоти (фото — на 22%). Ті, що зайшли разом, ідуть по черзі (крок 0,1 с). Елементи підвалу чекають, поки сторінка від'їде й відкриє їх. Те, що проскочило екран під час швидкого гортання, просто показується.
- **RevealWords** — текст заголовка по словах. Ставиться всередину заголовка; скрінрідер читає цілий текст, слова для нього сховано.

**Параметри RevealWords**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`text\` | текст заголовка (\`\\n\` — перенос, якщо в заголовка \`whitespace-pre-line\`) | — |
| \`srText\` | що читає скрінрідер замість \`text\` | \`text\` |
| \`enter\` | заголовок першого екрана: виходить із PageEnter, а не при прокрутці | \`false\` |
| \`renderWord\` | своє відображення слова (у «Пакетах» «→» стає ArrowIcon) | саме слово |

**Види появи (атрибут \`data-reveal\`)**

| Значення | Що відбувається |
| --- | --- |
| \`up\` | елемент піднімається знизу й проявляється |
| \`words\` | слова заголовка по черзі (ставить RevealWords) |
| \`line\` | верхня лінія (\`border-t\`) малюється зліва направо, а прямі нащадки без власного \`data-reveal\` піднімаються слідом |
| \`photo\` | рамка фото розкривається знизу вгору, від краю екрана, якщо фото вище за екран; картинка у своєму масштабі, без збільшення; з \`data-reveal-from="top"\` — згори вниз |

\`data-reveal-card\` — разом із \`data-reveal\` на картці сітки: картки виходять одна за одною, наступна — через 0,45 с після попередньої.

\`data-parallax\` — на самій рамці фото: рамка цілою зсувається за прокруткою на 4% висоти в кожен бік, картинка в ній не збільшується й не обрізається. Не ставте його на картинки, що стоять суцільною стрічкою (текст кейса): зсув дав би щілини.

**Стани.** Без атрибута \`data-revealed\` — чекає (схований, лише коли на \`<html>\` є \`data-reveal-on\`); \`run\` — іде поява; \`done\` — звичайний вигляд. Якщо в системі вимкнено анімації, елементи лише проявляються на місці. Без JS усе видно одразу (вбудований скрипт у layout ставить \`data-reveal-on\`, запобіжник за 3 с його знімає).

**Токени:** криві \`ease-soft\` (поява), \`ease-glide\` (лінія, фото); колір \`canvas\` (смужка, що закриває лінію, — тому \`line\` лише на тлі \`canvas\`). Стилі — у \`globals.css\`, розділ «Поява при прокрутці».

**Коли використовувати.** Для заголовків секцій, рядків списків, карток, ліній секцій і фото на сторінках сайту.

**Коли ні.** Для першої секції сторінки (там PageEnter) і шапки. Ставте на кожен рядок чи абзац, а не на блок цілком. Не ставте \`up\` на елемент усередині іншого \`up\`: поява подвоїться. Не ставте \`line\` на тлі, відмінному від \`canvas\`.

**Як брати в код**

\`\`\`tsx
import { RevealWords } from "@/components/Reveal/RevealWords";

<h2 className="text-section uppercase"><RevealWords text={title} /></h2>
<li data-reveal="line" className="border-t border-ink pt-3">…</li>
<div data-reveal="photo" data-parallax className="overflow-hidden">
  <Image … />
</div>
\`\`\`

У Storybook появу видно одразу при відкритті; змініть будь-який перемикач, щоб програти її знову.
`;

const meta = {
  title: "Components/Reveal",
  component: RevealWords,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: description } },
  },
  argTypes: {
    text: { control: "text" },
    srText: { control: "text" },
  },
  args: {
    text: "Лендінг або сайт під вашу задачу",
  },
  render: (args) => (
    // Новий key — новий запуск ScrollReveal: зміна перемикача програє появу знову.
    <div key={JSON.stringify(args)} className="flex flex-col gap-8 text-ink">
      <h2 className="text-section uppercase">
        <RevealWords {...args} />
      </h2>
      <ul className="grid gap-6 phone:grid-cols-3">
        {["Розмова", "Структура", "Дизайн"].map((item) => (
          <li key={item} data-reveal="line" className="flex flex-col gap-2 border-t border-ink pt-3">
            <p className="text-heading">{item}</p>
            <p className="text-body text-ink-muted">Рядки списку виходять по черзі, лінія над кожним малюється.</p>
          </li>
        ))}
      </ul>
      <div data-reveal="photo" data-parallax className="relative aspect-cover overflow-hidden rounded-card bg-line">
        <Image src={cover} alt="Nordic Frame — сайт архітектурного бренду" fill sizes="100vw" className="object-cover" />
      </div>
      <ScrollReveal />
    </div>
  ),
} satisfies Meta<typeof RevealWords>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
