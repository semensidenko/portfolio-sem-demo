import { LangSwitch } from "../LangSwitch/LangSwitch";
import type { Lang } from "../LangSwitch/LangSwitch";
import { Nav, defaultNavItems, defaultNavLabels } from "../Nav/Nav";
import type { NavItem, NavLabels } from "../Nav/Nav";
import { Logo } from "../Logo/Logo";
import { HeaderCta } from "./HeaderCta";
import { HeaderCtaButton } from "./HeaderCtaButton";

export interface HeaderProps {
  /** Ім'я в логотипі для скрінрідера (видимий знак — «sd.»). */
  logo?: string;
  /** Куди веде логотип: на сайті — верх головної потрібною мовою (`/#top`, `/en#top`). */
  logoHref?: string;
  /** Пункти меню. */
  items?: NavItem[];
  /** Адреса активного пункту меню. */
  activeHref?: string;
  /** Мова перемикача за замовчуванням. */
  defaultLang?: Lang;
  /** Викликається при зміні мови. */
  onLangChange?: (lang: Lang) => void;
  /** Адреси сторінки кожною мовою: вибір у перемикачі переходить на них. */
  langHrefs?: Partial<Record<Lang, string>>;
  /** Перемикач мови веде на ту саму сторінку іншою мовою (адреса з браузера). Має перевагу над `langHrefs`. */
  langSamePage?: boolean;
  /** Назва перемикача мови для скрінрідера. */
  langLabel?: string;
  /** Підписи меню й бургера для скрінрідера. */
  navLabels?: NavLabels;
  /** Текст кнопки запиту. */
  ctaLabel?: string;
  /** Куди веде кнопка запиту. */
  ctaHref?: string;
  /** Куди веде кнопка запиту на самій головній (`#contact`, форма внизу). Без нього — туди ж, куди `ctaHref`. */
  ctaHomeHref?: string;
  /**
   * id кнопки запиту на першому екрані. Якщо задано, кнопка в шапці (комп'ютер)
   * з'являється, лише коли ту кнопку прокручено вище екрана. Без нього видна завжди.
   */
  ctaRevealAfterId?: string;
  /** Чи відкрите мобільне меню на старті (для перегляду в Storybook). */
  defaultMenuOpen?: boolean;
}

/**
 * Шапка сайту: логотип, меню, перемикач мови й кнопка «Розповісти про проєкт».
 * Прилипає до верху при прокрутці. Від `desk` (1024px) стоїть на сітці першого екрана:
 * меню починається над кейсами, перемикач — біля правого краю, як у старому макеті.
 * На телефоні меню ховається в бургер, а кнопка запиту переїжджає в низ відкритого меню.
 * При завантаженні з'являється знизу (`animate-rise`), а з вимкненими анімаціями лише проявляється.
 */
export function Header({
  logo = "Семен Сіденко",
  logoHref = "#top",
  items = defaultNavItems,
  activeHref,
  defaultLang = "uk",
  onLangChange,
  langHrefs,
  langSamePage = false,
  langLabel = "Мова сайту",
  navLabels = defaultNavLabels,
  ctaLabel = "Розповісти про проєкт",
  ctaHref = "#contact",
  ctaHomeHref,
  ctaRevealAfterId,
  defaultMenuOpen = false,
}: HeaderProps) {
  // Шапка — найвище: z-20 над сторінкою (main z-10), що лежить над підвалом (z-0).
  return (
    <header className="sticky top-0 z-20 bg-canvas animate-rise">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-3 px-4 pt-4 pb-5 desk:grid desk:h-header desk:grid-cols-hero desk:items-start desk:gap-x-0 desk:px-7.5 desk:pb-0">
        {/* Висота як у кружка кнопки (56px макета): текст логотипа стоїть на одній лінії з меню й кнопкою. */}
        <a
          href={logoHref}
          className="mr-auto text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent desk:col-span-5 desk:col-start-1 desk:row-start-1 desk:mr-0 desk:flex desk:h-14 desk:items-center desk:justify-self-start"
        >
          <Logo name={logo} />
        </a>

        {/* До desk обгортка «прозора» (contents), і її діти стоять у рядку шапки напряму. */}
        {/*
          Від desk група займає колонки від тексту першого екрана до кейсів. Порожній відступ на початку
          ставить меню над кейсами; коли з'являється кнопка запиту, він стискається, і меню плавно
          зсувається ліворуч, не змінюючи проміжків між пунктами.
        */}
        <div className="contents desk:col-span-3 desk:col-start-5 desk:row-start-1 desk:flex desk:items-center desk:gap-8">
          <span aria-hidden="true" className="hidden desk:block desk:min-w-0 desk:shrink desk:nav-offset desk:-mr-8" />
          <Nav
            items={items}
            activeHref={activeHref}
            defaultOpen={defaultMenuOpen}
            labels={navLabels}
            mobileFooter={<HeaderCtaButton label={ctaLabel} href={ctaHref} homeHref={ctaHomeHref} />}
            className="desk:shrink-0"
          />

          <HeaderCta
            label={ctaLabel}
            href={ctaHref}
            homeHref={ctaHomeHref}
            revealAfterId={ctaRevealAfterId}
            className="shrink-0"
            langSwitch={
              <LangSwitch defaultValue={defaultLang} onChange={onLangChange} hrefs={langHrefs} samePage={langSamePage} label={langLabel} className="order-1 shrink-0 desk:order-none" />
            }
          />
        </div>
      </div>
    </header>
  );
}
