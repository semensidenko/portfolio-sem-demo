import { uk } from "@/i18n/dictionaries/uk";
import { CopyEmail } from "./CopyEmail";
import { FooterDust } from "./FooterDust";

export interface FooterChannel {
  /** Назва каналу (Telegram, Behance). */
  label: string;
  /** Що показати: нікнейм чи адреса. */
  value: string;
  /** Посилання. */
  href: string;
}

export interface FooterProps {
  /** Підпис над поштою (підказує, що клік копіює). */
  emailLabel?: string;
  /** Що показати після копіювання. */
  copied?: string;
  /** Адреса пошти. */
  email?: string;
  /** Підпис над каналами. */
  channelsLabel?: string;
  /** Інші канали зв'язку й роботи: відкриваються в новій вкладці. */
  channels?: FooterChannel[];
  /** Прихована для очей примітка для скрінрідера: посилання відкриється в новій вкладці. */
  newTab?: string;
  /** Рядок авторського права. */
  copyright?: string;
}

/**
 * Підвал сайту (`#footer`): чорний; пошта, що копіюється кліком, канали (Telegram, Behance),
 * рядок авторського права і велике «sd.» з пилу ліворуч по сітці (FooterDust), яке курсор
 * розвіює. На сторінці підвал лежить «під» нею: наприкінці сторінка від'їжджає вгору, як завіса,
 * і відкриває його. Шари: підвал `sticky bottom-0 z-0`, `main` поверх нього з білим тлом
 * (`relative z-10`), шапка — `z-20`. Не від'ємний z-index: інакше підвал опиняється під `body`
 * і не отримує ні кліків, ні руху миші.
 * Політику конфіденційності додамо, коли буде сторінка.
 */
export function Footer({
  emailLabel = uk.footer.emailLabel,
  copied = uk.footer.copied,
  email = uk.footer.email,
  channelsLabel = uk.footer.channelsLabel,
  channels = uk.footer.channels,
  newTab = uk.footer.newTab,
  copyright = uk.footer.copyright,
}: FooterProps) {
  return (
    <footer id="footer" className="sticky bottom-0 z-0 overflow-hidden bg-accent text-canvas">
      {/* Бічні поля як у першого екрана: 16px, від 1100px 30px старого макета. */}
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-section desk:px-7.5">
        <div className="flex flex-col gap-6 desk:flex-row desk:items-end desk:justify-between">
          <CopyEmail email={email} label={emailLabel} copied={copied} />
          <div className="flex flex-col gap-2">
            <p className="text-caption text-line uppercase">{channelsLabel}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {channels.map((channel) => (
                <li key={channel.href}>
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body text-canvas underline decoration-line underline-offset-4 transition-colors hover:decoration-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas motion-reduce:transition-none"
                  >
                    {channel.label} <span className="text-line">{channel.value}</span>
                    <span className="sr-only"> {newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-body text-line">{copyright}</p>
        </div>
        <FooterDust />
      </div>
    </footer>
  );
}
