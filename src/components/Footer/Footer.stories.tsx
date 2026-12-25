import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Footer } from "./Footer";

const description = `
**Що це.** Підвал сайту (якір \`#footer\`): чорний; пошта, що копіюється кліком (\`CopyEmail\`: підпис над адресою на мить стає «Скопійовано ✓»), навігація колонкою (пункти шапки; лінія під пунктом — при наведенні), канали лише іконками в кружках (\`TelegramIcon\`, \`BehanceIcon\` у стилі стрілки сайту; нова вкладка, назва каналу — для скрінрідера й підказкою), рядок авторського права зі стрілкою «нагору» (кружок, веде на \`#top\`) і велике «sd.» з пилу ліворуч по сітці (\`DustWord\`) з меншим підписом «SIDENKO · DESIGN» на тій самій лінії, як у логотипі: пилинки стоять рівною сіткою по формі знака, курсор розвіює їх, як вітер, і вони збираються назад. Кружки при наведенні заливаються білим.

**Завіса.** На сайті підвал лежить «під» сторінкою: \`sticky bottom-0 -z-10\`, а \`main\` поверх нього з білим тлом (\`relative z-0 bg-canvas\`). Наприкінці сторінка від'їжджає вгору й відкриває підвал. Тому весь підвал має вміщатися на екрані: знак не вищий за половину екрана. У Storybook завіси не видно — підвал стоїть сам.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`emailLabel\` | підпис над поштою | «Пошта · натисніть, щоб скопіювати» |
| \`copied\` | підпис після копіювання | «Скопійовано ✓» |
| \`email\` | адреса | пошта Семена |
| \`navLabel\` | підпис над меню | «Меню» |
| \`nav\` | пункти навігації: назва й посилання | пункти шапки |
| \`channelsLabel\` | підпис над каналами | «Канали» |
| \`channels\` | канали: назва, що показати, посилання, іконка (\`telegram\` / \`behance\` / \`dribbble\`) | Telegram, Behance, Dribbble |
| \`newTab\` | прихована примітка для скрінрідера | «(відкриється в новій вкладці)» |
| \`copyright\` | рядок авторського права | «© 2026 Семен Сіденко» |
| \`toTop\` | назва стрілки «нагору» (скрінрідер і підказка) | «Нагору» |
| \`privacyLabel\` | посилання на політику під © | «Політика конфіденційності» |
| \`privacyHref\` | адреса політики | \`/privacy\` |

Політику конфіденційності додамо, коли буде сторінка.

**Доступність і рух.** Знак з пилу декоративний (\`aria-hidden\`). Пошта — кнопка; підпис над нею в \`aria-live\`, тож скрінрідер почує «Скопійовано». Якщо копіювання недоступне, кнопка відкриває \`mailto:\`. З вимкненими анімаціями знак нерухомий.

**Поле натискання:** пункти меню й пошта — не нижче 24px (утиліта \`tap-target\`). Від \`desk\` усе в rem зменшується з шириною екрана, тому мінімум задано в пікселях.

**Токени:** тло \`bg-accent\`, текст \`canvas\`, другорядний \`line\`; \`font-display\` (знак), \`text-caption\`, \`text-heading\`, \`text-body\`; пропорції \`aspect-cover\` / від \`desk\` \`aspect-hero\` (полотно знака); відступи \`pt-section\`, 2, 6, 8.
`;

const meta = {
  title: "Components/Footer",
  component: Footer,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: description } },
  },
  argTypes: {
    emailLabel: { control: "text" },
    copied: { control: "text" },
    email: { control: "text" },
    navLabel: { control: "text" },
    nav: { control: "object" },
    channelsLabel: { control: "text" },
    channels: { control: "object" },
    newTab: { control: "text" },
    copyright: { control: "text" },
    toTop: { control: "text" },
    privacyLabel: { control: "text" },
    privacyHref: { control: "text" },
  },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
