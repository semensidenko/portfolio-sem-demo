import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Footer } from "./Footer";

const description = `
**Що це.** Підвал сайту (якір \`#footer\`): чорний, канали (Telegram, Behance — нова вкладка, для скрінрідера примітка \`newTab\`), пошта, що копіюється кліком (\`CopyEmail\`: підпис над адресою на мить стає «Скопійовано ✓»), рядок авторського права і велике «sd.» з пилу ліворуч по сітці (\`FooterDust\`): пилинки стоять рівною сіткою по формі знака, курсор розвіює їх, як вітер, і вони збираються назад.

**Завіса.** На сайті підвал лежить «під» сторінкою: \`sticky bottom-0 -z-10\`, а \`main\` поверх нього з білим тлом (\`relative z-0 bg-canvas\`). Наприкінці сторінка від'їжджає вгору й відкриває підвал. Тому весь підвал має вміщатися на екрані: знак не вищий за половину екрана. У Storybook завіси не видно — підвал стоїть сам.

**Параметри (пропси)**

| Пропс | Значення | За замовчуванням |
| --- | --- | --- |
| \`emailLabel\` | підпис над поштою | «Пошта · натисніть, щоб скопіювати» |
| \`copied\` | підпис після копіювання | «Скопійовано ✓» |
| \`email\` | адреса | пошта Семена |
| \`channelsLabel\` | підпис над каналами | «Канали» |
| \`channels\` | канали: назва, що показати, посилання | Telegram, Behance |
| \`newTab\` | прихована примітка для скрінрідера | «(відкриється в новій вкладці)» |
| \`copyright\` | рядок авторського права | «© 2026 Семен Сіденко» |

Політику конфіденційності додамо, коли буде сторінка.

**Доступність і рух.** Знак з пилу декоративний (\`aria-hidden\`). Пошта — кнопка; підпис над нею в \`aria-live\`, тож скрінрідер почує «Скопійовано». Якщо копіювання недоступне, кнопка відкриває \`mailto:\`. З вимкненими анімаціями знак нерухомий.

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
    channelsLabel: { control: "text" },
    channels: { control: "object" },
    newTab: { control: "text" },
    copyright: { control: "text" },
  },
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
