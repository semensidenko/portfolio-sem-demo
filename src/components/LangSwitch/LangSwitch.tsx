"use client";

import { useEffect, useState } from "react";
import { switchLocalePath } from "@/i18n/config";

export type Lang = "uk" | "en";

export interface LangSwitchProps {
  /** Обрана мова, якщо перемикачем керує батьківський компонент. */
  value?: Lang;
  /** Мова за замовчуванням, якщо перемикач сам пам'ятає вибір. */
  defaultValue?: Lang;
  /** Викликається, коли людина обирає іншу мову. */
  onChange?: (lang: Lang) => void;
  /** Назва групи кнопок для скрінрідера. */
  label?: string;
  /**
   * Адреси сторінки кожною мовою. Якщо задано, вибір мови переходить на цю адресу
   * (на сайті: `/` і `/en`). Без них перемикач лише повідомляє про вибір через `onChange`.
   */
  hrefs?: Partial<Record<Lang, string>>;
  /**
   * Перейти на ту саму сторінку іншою мовою (`/contact` ↔ `/en/contact`): адреса береться
   * з адреси браузера в момент вибору. Має перевагу над `hrefs`.
   */
  samePage?: boolean;
  className?: string;
}

const options: { lang: Lang; short: string; name: string }[] = [
  { lang: "uk", short: "UA", name: "Українська" },
  { lang: "en", short: "EN", name: "English" },
];

/**
 * Перемикач мови UA/EN: таблетка, у якій чорна «бульбашка» перетікає на обрану мову
 * з пружинкою й розтягується в русі, як крапля.
 * Дві кнопки з `aria-pressed`, тож скрінрідер чує, яка мова зараз увімкнена.
 */
export function LangSwitch({ value, defaultValue = "uk", onChange, label = "Мова сайту", hrefs, samePage = false, className }: LangSwitchProps) {
  const [inner, setInner] = useState<Lang>(defaultValue);
  const current = value ?? inner;
  // Анімація вмикається після першого кадру, щоб при завантаженні бульбашка не їхала.
  const [ready, setReady] = useState(false);
  // Лічильник перемикань: новий key перезапускає анімацію «краплі».
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  function choose(lang: Lang) {
    if (lang === current) return;
    if (value === undefined) setInner(lang);
    setMoves((m) => m + 1);
    onChange?.(lang);
    const href = samePage ? switchLocalePath(window.location.pathname, lang) : hrefs?.[lang];
    // Інша мова — інша сторінка (свій lang, заголовок, тексти), тому переходимо повністю.
    if (href) window.location.assign(href);
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={["relative inline-grid grid-cols-2 rounded-control inset-ring inset-ring-ink", className]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1/2 ${
          ready ? "transition-transform duration-550 ease-spring motion-reduce:transition-none" : ""
        } ${current === "en" ? "translate-x-full" : ""}`}
      >
        <span
          key={moves}
          className={`block size-full rounded-control bg-accent ${moves > 0 ? "motion-safe:animate-squash" : ""}`}
        />
      </span>
      {options.map(({ lang, short, name }) => {
        const active = lang === current;
        return (
          <button
            key={lang}
            type="button"
            lang={lang}
            aria-pressed={active}
            onClick={() => choose(lang)}
            className={`relative tap-target rounded-control px-3 py-4 text-label uppercase transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              active ? "cursor-default text-canvas" : "cursor-pointer text-ink"
            }`}
          >
            {short}
            {/* Повна назва лише для скрінрідера; видимий «UA»/«EN» лишається частиною назви кнопки. */}
            <span className="sr-only"> ({name})</span>
          </button>
        );
      })}
    </div>
  );
}
