"use client";

import { useState } from "react";
import { uk } from "@/i18n/dictionaries/uk";
import { BehanceIcon } from "../icons/BehanceIcon";
import { DribbbleIcon } from "../icons/DribbbleIcon";
import { LinkedInIcon } from "../icons/LinkedInIcon";
import { TelegramIcon } from "../icons/TelegramIcon";

export interface ContactChannel {
  label: string;
  /** Нік чи адреса. На сторінці не показується, лишається в даних. */
  value: string;
  /** Адреса каналу. Порожня — канал не показується (наприклад, поки немає профілю). */
  href: string;
  icon: "linkedin" | "behance" | "dribbble" | "telegram";
}

export interface ContactChannelsProps {
  /** Адреса пошти: показується великим текстом, клік відкриває поштову програму (`mailto:`). */
  email?: string;
  /** Підпис над поштою. */
  emailLabel?: string;
  /** Текст кнопки копіювання. */
  copyLabel?: string;
  /** Текст кнопки на 2 с після копіювання; те саме чує скрінрідер. */
  copiedLabel?: string;
  /** Канали: LinkedIn, Behance, Dribbble, Telegram. Відкриваються в новій вкладці. */
  channels?: ContactChannel[];
  /** Примітка для скрінрідера, що посилання відкриється в новій вкладці. */
  newTab?: string;
}

const icons = {
  linkedin: LinkedInIcon,
  behance: BehanceIcon,
  dribbble: DribbbleIcon,
  telegram: TelegramIcon,
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

/**
 * Канали зв'язку сторінки «Контакти»: пошта великим текстом (клік відкриває поштову програму,
 * `mailto:`), кнопка «Скопіювати пошту» (на 2 с «Пошту скопійовано», те саме чує скрінрідер,
 * `aria-live`) і канали з іконками в кружках. Кнопка й кружки при наведенні заливаються чорним.
 * Від 1024px — усе в один рядок, вужче — одне під одним, кнопка на всю ширину.
 */
export function ContactChannels({
  email = uk.footer.email,
  emailLabel = uk.contactPage.emailLabel,
  copyLabel = uk.contactPage.copy,
  copiedLabel = uk.contactPage.copied,
  channels = uk.contactPage.channels,
  newTab = uk.footer.newTab,
}: ContactChannelsProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Копіювання недоступне (старий браузер, немає дозволу) — відкриваємо пошту.
      window.location.href = `mailto:${email}`;
    }
  };

  const visible = channels.filter((c) => c.href);

  return (
    <div className="flex flex-col gap-2">
      {/* Підпис над рядком: так пошта, кнопка й канали стоять на одній лінії по центру. */}
      <p data-reveal="up" className="text-caption text-ink-muted uppercase">{emailLabel}</p>
      <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:gap-8">
        <a
          href={`mailto:${email}`}
          data-reveal="up"
          className={`inline-flex tap-target flex-wrap items-center text-heading wrap-anywhere text-ink desk:flex-nowrap desk:whitespace-nowrap ${focusRing}`}
        >
          {/* На вузькому екрані адреса переноситься перед «@», а не посеред домену; від desk (1024px) — в один рядок. */}
          {email.split("@")[0]}
          {email.includes("@") && (
            <span className="inline-block">
              @{email.split("@").slice(1).join("@")}
            </span>
          )}
        </a>

        <button
          type="button"
          onClick={copy}
          data-reveal="up"
          className={`w-full cursor-pointer whitespace-nowrap rounded-control border border-ink-muted px-4 py-2 text-label font-bold text-ink transition-colors hover:border-accent hover:bg-accent hover:text-canvas focus-visible:border-accent focus-visible:bg-accent focus-visible:text-canvas active:border-ink-muted active:bg-ink-muted active:text-canvas lg:w-auto ${focusRing}`}
        >
          {copied ? copiedLabel : copyLabel}
        </button>
        {/* Окремо для скрінрідера: зміну тексту кнопки під фокусом читають не всі. */}
        <p aria-live="polite" className="sr-only">
          {copied ? copiedLabel : ""}
        </p>

        {visible.length > 0 && (
          <ul className="flex flex-col gap-4 lg:ml-auto lg:flex-row lg:gap-6">
            {visible.map(({ label, href, icon }) => {
              const Icon = icons[icon];
              return (
                <li key={label} data-reveal="up">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex items-center gap-3 text-ink ${focusRing}`}
                  >
                    <span className="rounded-control border border-ink-muted p-3 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-canvas group-focus-visible:border-accent group-focus-visible:bg-accent group-focus-visible:text-canvas group-active:border-ink-muted group-active:bg-ink-muted group-active:text-canvas">
                      <Icon className="size-6" />
                    </span>
                    {/* Лише назва каналу: адреса чи нік не показуються (вони в посиланні). */}
                    <span className="text-label">{label}</span>
                    <span className="sr-only"> {newTab}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
