"use client";

import { useState } from "react";
import { uk } from "@/i18n/dictionaries/uk";
import { BehanceIcon } from "../icons/BehanceIcon";
import { LinkedInIcon } from "../icons/LinkedInIcon";
import { TelegramIcon } from "../icons/TelegramIcon";

export interface ContactChannel {
  label: string;
  /** Що показати текстом (нік чи адреса). */
  value: string;
  /** Адреса каналу. Порожня — канал не показується (наприклад, поки немає профілю). */
  href: string;
  icon: "linkedin" | "behance" | "telegram";
}

export interface ContactChannelsProps {
  /** Адреса пошти: показується великим текстом, клік її копіює (як у підвалі). */
  email?: string;
  /** Підпис над поштою (з підказкою, що клік копіює). */
  emailLabel?: string;
  /** Підпис над поштою на 2 с після копіювання; те саме чує скрінрідер. */
  copiedLabel?: string;
  /** Текст кнопки, що відкриває поштову програму (`mailto:`). */
  writeLabel?: string;
  /** Канали: LinkedIn, Behance, Telegram. Відкриваються в новій вкладці. */
  channels?: ContactChannel[];
  /** Примітка для скрінрідера, що посилання відкриється в новій вкладці. */
  newTab?: string;
}

const icons = { linkedin: LinkedInIcon, behance: BehanceIcon, telegram: TelegramIcon };

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

/**
 * Канали зв'язку сторінки «Контакти»: пошта великим текстом — клік її копіює, як у підвалі
 * (підпис над нею на 2 с стає «Пошту скопійовано», і те саме чує скрінрідер, `aria-live`);
 * кнопка «Написати листом» відкриває поштову програму (`mailto:`); канали з іконками в кружках.
 * Від 1024px — усе в один рядок, вужче — одне під одним, кнопка на всю ширину.
 */
export function ContactChannels({
  email = uk.footer.email,
  emailLabel = uk.contactPage.emailLabel,
  copiedLabel = uk.contactPage.copied,
  writeLabel = uk.contactPage.write,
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
    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-8">
      <div className="flex flex-col items-start gap-2">
        {/* Підпис і є повідомленням про копіювання: зміну чує скрінрідер. */}
        <p aria-live="polite" className="text-caption text-ink-muted uppercase">
          {copied ? copiedLabel : emailLabel}
        </p>
        <button
          type="button"
          onClick={copy}
          className={`tap-target cursor-pointer text-left text-heading wrap-anywhere text-ink decoration-2 underline-offset-4 hover:underline desk:whitespace-nowrap ${focusRing}`}
        >
          {/* На вузькому екрані адреса переноситься перед «@», а не посеред домену; від desk (1024px) — в один рядок. */}
          {email.split("@")[0]}
          {email.includes("@") && <span className="inline-block">@{email.split("@").slice(1).join("@")}</span>}
        </button>
      </div>

      <a
        href={`mailto:${email}`}
        className={`w-full cursor-pointer text-center whitespace-nowrap rounded-control border border-ink-muted px-6 py-3 text-label font-bold text-ink uppercase transition-colors motion-reduce:transition-none hover:bg-surface lg:w-auto ${focusRing}`}
      >
        {writeLabel}
      </a>

      {visible.length > 0 && (
        <ul className="flex flex-col gap-4 lg:ml-auto lg:flex-row lg:gap-6">
          {visible.map(({ label, value, href, icon }) => {
            const Icon = icons[icon];
            return (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center gap-3 text-ink ${focusRing}`}
                >
                  <span className="rounded-control border border-ink-muted p-3 transition-colors motion-reduce:transition-none group-hover:border-accent group-hover:bg-accent group-hover:text-canvas group-focus-visible:border-accent group-focus-visible:bg-accent group-focus-visible:text-canvas">
                    <Icon className="size-6" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-label uppercase">{label}</span>
                    {value !== label && <span className="text-caption text-ink-muted">{value}</span>}
                  </span>
                  <span className="sr-only"> {newTab}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
