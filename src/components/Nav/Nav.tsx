"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

export interface NavItem {
  label: string;
  href: string;
}

export const defaultNavItems: NavItem[] = [
  { label: "Роботи", href: "#works" },
  { label: "Пакети", href: "#packages" },
  { label: "Процес", href: "#process" },
  { label: "Про мене", href: "#about" },
  { label: "Контакти", href: "#contact" },
];

export interface NavLabels {
  /** Назва меню для скрінрідера. */
  nav: string;
  /** Підпис бургера, коли меню закрите. */
  open: string;
  /** Підпис бургера, коли меню відкрите. */
  close: string;
  /** Прихована примітка для пункту, що відкривається в новій вкладці (адреса з `http`). */
  newTab?: string;
}

export const defaultNavLabels: NavLabels = {
  nav: "Основна навігація",
  open: "Відкрити меню",
  close: "Закрити меню",
  newTab: "(відкриється в новій вкладці)",
};

export interface NavProps {
  /** Пункти меню. За замовчуванням п'ять розділів головної. */
  items?: NavItem[];
  /**
   * Адреса активного пункту: він має `aria-current="page"`. Без пропса активним стає пункт,
   * чия адреса збігається з адресою відкритої сторінки (`/about`, `/en/contact`); якорі головної — ні.
   */
  activeHref?: string;
  /** Чи відкрите мобільне меню на старті (для перегляду в Storybook). */
  defaultOpen?: boolean;
  /** Що показати внизу відкритого мобільного меню (наприклад, кнопку запиту). */
  mobileFooter?: ReactNode;
  /** Підписи для скрінрідера потрібною мовою. */
  labels?: NavLabels;
  /** Додаткові класи для `<nav>` (наприклад, вертикальне вирівнювання в шапці). */
  className?: string;
}

/** Три лінії, які при відкритті плавно складаються в хрестик (як у старому макеті). */
function BurgerIcon({ open }: { open: boolean }) {
  const line =
    "transform-fill origin-center transition duration-250";
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-6">
      <rect x="2" y="5" width="20" height="2" className={`${line} ${open ? "translate-y-1.5 rotate-45" : ""}`} />
      <rect x="2" y="11" width="20" height="2" className={`${line} ${open ? "opacity-0" : ""}`} />
      <rect x="2" y="17" width="20" height="2" className={`${line} ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
    </svg>
  );
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

/**
 * Головне меню сайту. На комп'ютері (від `desk`, 1024px) — рядок пунктів великими літерами з проміжком 56px макета.
 * На телефоні й планшеті — кнопка-бургер у кружку, а пункти випадають списком на всю ширину.
 *
 * Компонент повертає кнопку-бургер і `<nav>` поруч, без обгортки: їх розставляє
 * батьківський flex-контейнер з `flex-wrap` (див. Header).
 */
export function Nav({ items = defaultNavItems, activeHref, defaultOpen = false, mobileFooter, labels = defaultNavLabels, className }: NavProps) {
  const pathname = usePathname();
  const current = activeHref ?? pathname;
  const [open, setOpen] = useState(defaultOpen);
  const navId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Escape закриває мобільне меню й повертає фокус на бургер.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Коли вікно розширюється до комп'ютерного розміру, мобільне меню закривається.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 68.75rem)");
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  /*
   * Край першого пункту меню («Роботи») для сітки секцій сторінок: відстань від лівого поля вмісту
   * шапки (`max-w-page`, як у секцій) до першого пункту — у змінній `--nav-start` на <html>.
   * Її читає утиліта `grid-cols-nav` (globals.css): фото й тексти секцій «Про мене» стають з цього краю.
   * Положення меню залежить від ширини пунктів і кнопки запиту (мова, шрифт) і зсувається, коли
   * кнопка з'являється, тому міряємо в браузері й оновлюємо при будь-якій зміні розмірів поруч.
   */
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const container = nav?.closest("header")?.firstElementChild;
    if (!nav || !(container instanceof HTMLElement)) return;
    const root = document.documentElement;
    const update = () => {
      const first = nav.querySelector("a");
      if (!first || first.offsetParent === null) return; // меню сховане (бургер)
      const padding = parseFloat(getComputedStyle(container).paddingLeft) || 0;
      const start = first.getBoundingClientRect().left - container.getBoundingClientRect().left - padding;
      root.style.setProperty("--nav-start", `${start}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    // Відступ перед меню (стискається, коли з'являється кнопка), саме меню й шапка.
    [nav, nav.previousElementSibling, container].forEach((el) => el && observer.observe(el));
    container.addEventListener("transitionend", update);
    document.fonts?.ready.then(update);
    return () => {
      observer.disconnect();
      container.removeEventListener("transitionend", update);
      root.style.removeProperty("--nav-start");
    };
  }, []);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={navId}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
        className={`order-2 cursor-pointer rounded-control border border-ink bg-canvas p-3 text-ink desk:hidden ${focusRing}`}
      >
        <BurgerIcon open={open} />
      </button>

      <nav
        ref={navRef}
        id={navId}
        aria-label={labels.nav}
        className={`${open ? "order-3 basis-full" : "hidden"} desk:order-none desk:block desk:basis-auto ${className ?? ""}`}
      >
        <ul className="flex flex-col desk:flex-row desk:gap-14">
          {items.map((item) => {
            const active = item.href === current;
            // Адреса з http відкривається в новій вкладці.
            const external = item.href.startsWith("http");
            // Ключ — назва: так пункти лишаються різними, навіть якщо два ведуть на один якір.
            return (
              <li key={item.label} className="border-t border-line desk:border-0">
                <a
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => setOpen(false)}
                  className={`group block tap-target py-4 text-lead whitespace-nowrap uppercase text-ink desk:flex desk:items-center desk:py-0 desk:text-label ${focusRing}`}
                >
                  {/* Лінія під пунктом: в активного (поточна сторінка) видна завжди, в інших — при наведенні чи фокусі, як у TextLink */}
                  <span className="relative inline-block">
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-1 h-0.5 origin-left ${active ? "" : "motion-safe:scale-x-0 motion-reduce:opacity-0"} bg-ink transition-transform duration-450 motion-safe:group-hover:scale-x-100 motion-safe:group-focus-visible:scale-x-100 motion-reduce:group-hover:opacity-100 motion-reduce:group-focus-visible:opacity-100`}
                    />
                  </span>
                  {external && <span className="sr-only"> {labels.newTab ?? defaultNavLabels.newTab}</span>}
                </a>
              </li>
            );
          })}
        </ul>
        {mobileFooter && (
          // Кнопка може вести на якір цієї ж сторінки, тож меню закривається, як і після вибору пункту.
          <div
            onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}
            className="border-t border-line pt-6 pb-2 desk:hidden"
          >
            {mobileFooter}
          </div>
        )}
      </nav>
    </>
  );
}
