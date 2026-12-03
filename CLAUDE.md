@AGENTS.md

# Сайт-портфоліо Семена Сіденка

## Стек

- Next.js (App Router)
- TypeScript
- Tailwind CSS

## Робота з Git

- Уся робота йде в гілці `main`.
- Нових гілок не створюй, поки я прямо не попрошу.
- Пуш у `main` публікує сайт, тому перед кожним пушем питай мене.

## Токени

Єдине джерело значень: блоки `@theme` і `@theme inline` у [src/app/globals.css](src/app/globals.css). Перегляд: Storybook, сторінка `Foundations/Tokens` ([src/design-system/Tokens.mdx](src/design-system/Tokens.mdx)). Стандартні кольори, розміри тексту, радіуси, пропорції й шрифти Tailwind скинуто.

- Кольори: `canvas`, `surface`, `line`, `accent`, `ink`, `ink-muted`, `danger`.
- Шрифти: `font-sans` (Inter, увесь текст), `font-display` (Urbanist, лише латиниця: слово «design.» і знак логотипа «sd.»). Підключення в [src/app/fonts.ts](src/app/fonts.ts).
- Текст: `text-caption`, `text-compact` (15px, вузький телефон), `text-small` (16px, плашка картки), `text-meta` (17px, роль), `text-body`, `text-label` (з `uppercase`; для дій ще `font-bold`), `text-lead`, `text-heading`, `text-card` (назва в картці пакета), `text-section` (заголовок розділу, з `uppercase`), `text-poster` (найбільший заголовок блоку, «Контакти»), `text-logo` (знак логотипа «sd.»), `text-display`. Жирність: `font-normal`, `font-medium`, `font-bold`.
- Радіуси: `rounded-control` (таблетка: кнопки, поля, перемикач), `rounded-card` (прямі кути: картки, картинки), `rounded-tag` (14px: плашка на картці кейса).
- Пропорції: `aspect-cover` (обкладинка кейса), `aspect-portrait` (портрет 229:299), `aspect-hero` (перший екран без шапки, разом із шапкою 1920×960).
- Рух: криві `ease-spring`, `ease-soft`, `ease-glide`; анімації `animate-rise` (поява знизу, затримка — змінна `--delay`), `animate-letter` (друк літери), `animate-squash` («крапля» перемикача), `animate-caret` (курсор друку, «Про мене»). Анімації — лише з `motion-safe:`, переходи — з `motion-reduce:transition-none`.
- Утиліти розкладки в `globals.css`: `grid-cols-hero` (колонки першого екрана), `nav-offset` (відступ меню в шапці), `h-screen-fit` (висота екрана під шапкою: блок «Процес» від `desk`), `h-pin-track` (доріжка закріпленого «Процесу»), `scrollbar-none`.
- Відступи: кроки 2, 3, 4, 6, 8 (8, 12, 16, 24, 32 px); точні значення старого макета (наприклад, 14 = 56px меню, 7.5 = 30px полів) — лише там, де потрібна ідентичність, з коментарем.
- Розміри: `size-cta` (кружок 70px), `h-header` (шапка 87px), `py-section` (відступ над і під блоком головної, 96px).
- Брейкпоінти: `phone:` (від 481px), `desk:` (від 1100px). Від 1100px кореневий шрифт = ширина / 120, тож усе в rem масштабується, як у старому макеті.
- Ширина сторінки: `max-w-page`.

## Компоненти

Кожен компонент лежить у `src/components/<Назва>/` разом з історією `<Назва>.stories.tsx`. Повний опис — на сторінці Docs у Storybook.

- **Button** ([src/components/Button/Button.tsx](src/components/Button/Button.tsx)) — текст великими літерами й кружок зі стрілкою. Варіанти `primary` / `secondary`, розміри `md` / `lg`, `disabled` через `aria-disabled` з поясненням `disabledReason`, `href` робить посилання. Storybook: `Components/Button`.
- **Logo** ([src/components/Logo/Logo.tsx](src/components/Logo/Logo.tsx)) — знак «sd.» шрифтом `font-display` і підпис «SIDENKO · DESIGN» поруч в один рядок; `variant` `full` / `mark` (лише знак), `name` — ім'я для скрінрідера. Колір від батьківського тексту. Storybook: `Components/Logo`.
- **FormField** ([src/components/FormField/FormField.tsx](src/components/FormField/FormField.tsx)) — поле форми з підписом над ним: однорядкове (`<input>`, `rounded-control`) або багаторядкове для повідомлення (`multiline`, `rows`; `<textarea>`, `rounded-tag`). Власний `id` поля для посилань зі зведення помилок (текст помилки має id `<id>-error`), `autoComplete` та інші атрибути поля передаються як є. Підказка під полем `hint` (поки є помилка, замість неї текст помилки). Стани: default, hover, focus, заповнене, помилка (`error` + `errorMessage`, перед текстом візуально прихований префікс `errorPrefix`, за замовчуванням «Помилка:»), `disabled`. Storybook: `Components/FormField`.
- **Header** ([src/components/Header/Header.tsx](src/components/Header/Header.tsx)) — шапка сайту: логотип Logo (знак «sd.» з підписом; `logo` — ім'я для скрінрідера), Nav, LangSwitch і Button «Розповісти про проєкт». Прилипає до верху (`sticky`). Від `desk` (1100px) в один рядок, вужче — бургер, кнопка запиту в мобільному меню. На комп'ютері, коли кнопку першого екрана прокручено, перемикач мови ховається, а праворуч виїжджає кнопка запиту; меню плавно зсувається ліворуч, проміжки між пунктами не змінюються. Тексти меню й кнопок не переносяться. Storybook: `Components/Header`.
- **Nav** ([src/components/Nav/Nav.tsx](src/components/Nav/Nav.tsx)) — меню з п'яти пунктів (Роботи, Пакети, Процес, Про мене, Контакти; поки блоку «Роботи» немає, цей пункт веде на Behance — пункт з адресою `http` відкривається в новій вкладці з приміткою `labels.newTab` для скрінрідера), активний через `activeHref` (лише `aria-current`, без підкреслення); лінія під пунктом — лише при наведенні. Повертає бургер і `<nav>` без обгортки: потрібен батьківський flex-контейнер з `flex-wrap`. Storybook: `Components/Nav`.
- **LangSwitch** ([src/components/LangSwitch/LangSwitch.tsx](src/components/LangSwitch/LangSwitch.tsx)) — перемикач UA/EN з «бульбашкою», кнопки з `aria-pressed`. З `hrefs` переходить на сторінку іншою мовою (повне завантаження), без них лише повідомляє про вибір через `onChange`. Storybook: `Components/LangSwitch`.
- **Hero** ([src/components/Hero/Hero.tsx](src/components/Hero/Hero.tsx)) — перший екран головної: портрет, ім'я й роль, TextLink «Дивитися роботи» (лише з `worksHref`; поки блоку «Роботи» немає, веде на Behance у новій вкладці з приміткою `newTab` для скрінрідера), заголовок h1 з текстом і Button, CaseCarousel, велике слово «design.». Від `desk` (1100px) один ряд у пропорціях старого макета (утиліта `grid-cols-hero` у `globals.css`), вужче — дві колонки. Стоїть на головній у [src/app/[lang]/page.tsx](src/app/[lang]/page.tsx). Анімації як у старому макеті: поява блоків, друк слова й хвиля літер (`DisplayWord.tsx`), нахил фото за мишею (`TiltPortrait.tsx`). Storybook: `Components/Hero`.
- **TextLink** ([src/components/TextLink/TextLink.tsx](src/components/TextLink/TextLink.tsx)) — посилання-дія великими літерами з лінією, що «малюється» при наведенні («Дивитися роботи»); лінії в спокої немає. Storybook: `Components/TextLink`.
- **CaseCard** ([src/components/CaseCard/CaseCard.tsx](src/components/CaseCard/CaseCard.tsx)) — картка кейса 4:3, уся картка — посилання (адреса з `http` — у новій вкладці, примітка `newTab` для скрінрідера); плашка з назвою й форматом і кружок зі стрілкою з'являються при наведенні (на сенсорних екранах видні завжди). Storybook: `Components/CaseCard`.
- **CaseCarousel** ([src/components/CaseCarousel/CaseCarousel.tsx](src/components/CaseCarousel/CaseCarousel.tsx)) — карусель CaseCard: дві картки від `desk`, одна вужче; свайп, трекпад, крапки. Автозміна кожні 5 с (`autoplayMs`) з паузою при наведенні, фокусі й кнопкою паузи; вимкнена, якщо в системі вимкнено анімації. Storybook: `Components/CaseCarousel`.

- **Works** ([src/components/Works/Works.tsx](src/components/Works/Works.tsx)) — **відкладено: на сторінці поки немає**, компонент і історія лишаються; посилань на `#works` на сайті теж немає (пункт меню «Роботи» й картки каруселі ведуть на Behance, `WORKS_HREF` у `src/content/cases.ts`). Чорний блок «Роботи» (`#works`; текст `canvas`, другорядний `line`): підпис «01 / Роботи», заголовок і текст, як у «Пакетах», під ними «хвиля назв» ([WorksWave.tsx](src/components/Works/WorksWave.tsx)): сцена прилипає, назви кейсів пливуть угору, праворуч назустріч формат, сфера й опис кейса (`cases.*.description`), у центрі картинка поточного кейса; на телефоні опис під картинкою. Кейс із полем `sequence` (зараз FWD: 60 кадрів WebP у `public/works/fwd`) замість картинки показує анімацію, яку гортає прокрутка. Хвиля `aria-hidden`; справжній список кейсів — для скрінрідерів і замість хвилі з вимкненими анімаціями. Кейси — `getWorks(dict)` у [src/content/cases.ts](src/content/cases.ts), сфери — `cases.*.sphere` у словниках. Storybook: `Components/Works`.
- **PackageCard** ([src/components/PackageCard/PackageCard.tsx](src/components/PackageCard/PackageCard.tsx)) — картка пакета: номер і категорія, кружок зі стрілкою, велика назва, для кого, факти через «/». Варіанти `light` (рамка `line`) і `dark` (заливка `accent`, картка «Не знаю, що обрати»); `image` — картинка-тло; `dots` — анімоване тло з дрібного пилу по центру ([DotField.tsx](src/components/PackageCard/DotField.tsx)): пил сам пливе, а курсор здуває його, як вітер (на сайті — у темної картки). Світла картка при наведенні заливається чорним: кружок зі стрілкою розростається на всю картку. Уся картка — посилання; від `desk` пропорція `aspect-cover`. Storybook: `Components/PackageCard`.
- **Packages** ([src/components/Packages/Packages.tsx](src/components/Packages/Packages.tsx)) — блок «Пакети» на головній (`#packages`): підпис «02 / Пакети», великий заголовок ліворуч, текст і Button праворуч, три PackageCard і примітка про вартість. Стрілка «→» у заголовку — ArrowIcon, як у кнопках, заввишки з великі літери. Кейсів у блоці немає навмисно. Тексти карток — у словниках мови (`packages.items` у [src/i18n/dictionaries](src/i18n/dictionaries)). Storybook: `Components/Packages`.
- **Contact** ([src/components/Contact/Contact.tsx](src/components/Contact/Contact.tsx)) — блок «Контакти» на головній (`#contact`): світле тло `surface`, ліворуч паперовий літачок з пилу ([ContactFigure.tsx](src/components/Contact/ContactFigure.tsx), лише від `desk`: пил збирається в літачок, коли блок з'являється, літачок летить хвилястою траєкторією з креном і поворотами, позаду слід, повз пролітає «зустрічне повітря», унизу тінь з пилу; курсор розносить пил; після надсилання заявки (`data-contact-state="sent"` у формі) літачок відлітає, і збирається новий), праворуч фраза з виділеними словами й великий заголовок (`text-poster`), під ними форма заявки ([ContactForm.tsx](src/components/Contact/ContactForm.tsx)) на лінії кейсів: ім'я й пошта в один ряд, повідомлення (до 1000 символів), кнопка праворуч. Поля — FormField, кнопка — Button. Поле-пастка для ботів, зведення помилок над формою з фокусом, стани «Надсилаю…» і успіх у постійній області `role="status"`, біля кнопки — рядок про час відповіді (`contact.replyTime`). Подвійне натискання дає одну заявку (`sendingRef` у ContactForm). Перевірки — [src/content/contact.ts](src/content/contact.ts), спільні для браузера й серверної функції [src/app/[lang]/contact-action.ts](src/app/[lang]/contact-action.ts). Заявка йде листом через Resend (див. «Форма заявки»). Storybook: `Components/Contact`.
- **Process** ([src/components/Process/Process.tsx](src/components/Process/Process.tsx)) — чорний блок «Процес» (`#process`; текст `canvas`, другорядний `line`): текст ліворуч, п'ять кроків праворуч уздовж лінії, якою за прокруткою тече «матерія» з пилу ([ProcessMatter.tsx](src/components/Process/ProcessMatter.tsx)); пройдена частина лінії біліє, точки кроків на лінії «запалюються», крок біля згустку яскравий. Кроки — кнопки, що ведуть до свого етапу ([scrollToStep.ts](src/components/Process/scrollToStep.ts)). Від `desk` блок заввишки з екран (`h-screen-fit`) і закріплений: обгортка `data-process-track` (`h-pin-track`) вища за екран, прокрутка по черзі вмикає кроки (етап — у `data-stage` доріжки), а ліворуч великі номери «барабаном» і своя об'ємна фігура з пилу для кожного кроку ([ProcessStages.tsx](src/components/Process/ProcessStages.tsx)); маленьких номерів біля кроків тоді немає. З вимкненими анімаціями — звичайний блок із номерами. Тексти — `process` у словниках. Storybook: `Components/Process`.
- **About** ([src/components/About/About.tsx](src/components/About/About.tsx)) — блок «Про мене» (`#about`): підпис, фраза-позиціонування, що друкується з курсором, коли з'являється на екрані ([TypedPhrase.tsx](src/components/About/TypedPhrase.tsx)), і чотири факти. Тексти — `about` у словниках. Storybook: `Components/About`.
- **Footer** ([src/components/Footer/Footer.tsx](src/components/Footer/Footer.tsx)) — чорний підвал (`#footer`): пошта, що копіюється кліком ([CopyEmail.tsx](src/components/Footer/CopyEmail.tsx)), навігація колонкою (пункти шапки), канали Telegram і Behance лише іконками в кружках (`footer.channels` у словниках, нова вкладка), © зі стрілкою «нагору» (`#top`), велике «sd.» з пилу ліворуч по сітці з меншим підписом «SIDENKO · DESIGN», як у логотипі ([FooterDust.tsx](src/components/Footer/FooterDust.tsx)), яке курсор розвіює. Якорі прокручуються плавно (`motion-safe:scroll-smooth` на `<html>`). Лежить під сторінкою «завісою»: підвал `sticky bottom-0 z-0`, `main` у [layout.tsx](src/app/[lang]/layout.tsx) — `relative z-10 bg-canvas`, шапка — `z-20` (від'ємний z-index не можна: підвал не отримував би кліків і руху миші); тому підвал не вищий за екран. Пил рахується, лише поки підвал відкрито, і засинає, коли осів. Політику додамо, коли буде сторінка. Storybook: `Components/Footer`.

Спільне: іконки — [src/components/icons](src/components/icons) (стрілка ArrowIcon, TelegramIcon, BehanceIcon: суцільна заливка `currentColor`, поле 24×24); дані кейсів — [src/content/cases.ts](src/content/cases.ts); картинки — `src/assets` (імпортуються в код).

## Мови

- Українська на `/`, англійська на `/en`. Сторінки лежать у `src/app/[lang]/`; [src/proxy.ts](src/proxy.ts) тихо віддає `/` як `/uk`, а `/uk` переадресовує на `/`.
- Усі тексти сайту — у словниках [src/i18n/dictionaries/uk.ts](src/i18n/dictionaries/uk.ts) (головний, пишемо тут) і [en.ts](src/i18n/dictionaries/en.ts) (переклад, та сама будова; перевіряє Семен). Сторінка бере словник через `getDictionary(lang)` і передає тексти компонентам пропсами.
- У компонентах текстів не вписуємо: лише пропси з українським значенням за замовчуванням (для Storybook). Новий текст — новий ключ в обох словниках.
- Заголовок, опис і `hreflang` кожної мови задає `generateMetadata` у [src/app/[lang]/layout.tsx](src/app/[lang]/layout.tsx).

## Форма заявки

- Серверна функція форми — `submitContact` у [src/app/[lang]/contact-action.ts](src/app/[lang]/contact-action.ts). Після перевірки полів і пастки для ботів вона надсилає лист через Resend (`resend.emails.send()`, клієнт створюється всередині функції): від «Портфоліо <onboarding@resend.dev>», на пошту зі змінної `CONTACT_EMAIL`, а без неї — на адресу з коду (`DEFAULT_TO`, пошта, на яку зареєстровано Resend), `replyTo` — пошта відвідувача, текст простий (`text`).
- Ключ — у змінній `RESEND_API_KEY`, адреса отримувача — у `CONTACT_EMAIL` (необов'язкова): локально в `.env.local`, на сайті — у змінних середовища Vercel. У код ключ не записуємо.
- Будь-який збій (немає ключа, виняток, `error` у відповіді Resend) — статус `failed`: форма лишається з усім введеним, над нею текст `contact.sendFailed`; сама помилка — у `console.error` на сервері (без ключа).
- Файли `.env*` не відкриваємо й не читаємо; вони в `.gitignore`.
- Антивірус AVG на комп'ютері Семена підміняє сертифікати HTTPS, тому `npm run dev` запускає Next із `node --use-system-ca` (як і Storybook): інакше запит до Resend падає з «unable to verify the first certificate». У PowerShell запускати `npm.cmd run dev` — `npm` там заблоковано політикою сценаріїв.

## Правила

- У компонентах і історіях лише класи з токенів: без hex і rgb, без стандартних класів Tailwind поза системою (`text-sm`, `bg-white`), без значень у квадратних дужках, без відступів поза набором.
- Межа поля форми й кнопки без заливки: `ink-muted`, не `line`.
- Компоненти й токени переглядаємо лише в Storybook (`npm run storybook`), тимчасових сторінок на сайті не робимо.
- Одна історія на компонент з Controls і сторінка docs.
- Шапка і футер — лише в [src/app/[lang]/layout.tsx](src/app/[lang]/layout.tsx), сторінки їх не повторюють.

## Посилання

- План сайту: [docs/plan.md](docs/plan.md)
- Опис головної (секції, `id`, поведінка на 375, 768, 1024 і 1440): [docs/homepage.md](docs/homepage.md)
- Спільне для всіх сторінок (шапка, обгортка `main`, підвал): [docs/layout.md](docs/layout.md)
- Токени: [src/app/globals.css](src/app/globals.css)
