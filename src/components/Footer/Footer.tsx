import { uk } from "@/i18n/dictionaries/uk";
import { CopyEmail } from "./CopyEmail";
import { DustWord } from "../DustWord/DustWord";
import { ArrowIcon } from "../icons/ArrowIcon";
import { BehanceIcon } from "../icons/BehanceIcon";
import { DribbbleIcon } from "../icons/DribbbleIcon";
import { TelegramIcon } from "../icons/TelegramIcon";

/** Іконки каналів — в одному стилі зі стрілкою сайту (суцільна заливка кольором тексту). */
const channelIcons = { telegram: TelegramIcon, behance: BehanceIcon, dribbble: DribbbleIcon };

export interface FooterChannel {
  /** Назва каналу (Telegram, Behance, Dribbble). */
  label: string;
  /** Що показати: нікнейм чи адреса. */
  value: string;
  /** Посилання. */
  href: string;
  /** Іконка каналу в кружку перед назвою. */
  icon?: keyof typeof channelIcons;
}

export interface FooterProps {
  /** Підпис над навігацією. */
  navLabel?: string;
  /** Пункти навігації — ті самі, що в шапці. */
  nav?: { label: string; href: string }[];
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
  /** Назва стрілки «нагору» для скрінрідера й підказки. */
  toTop?: string;
  /** Текст посилання на політику конфіденційності (під ©). */
  privacyLabel?: string;
  /** Адреса політики потрібною мовою. */
  privacyHref?: string;
}

/**
 * Підвал сайту (`#footer`): чорний; пошта, що копіюється кліком, навігація (пункти шапки),
 * канали іконками в кружках (Telegram, Behance, Dribbble),
 * рядок авторського права і велике «sd.» з пилу ліворуч по сітці (DustWord), яке курсор
 * розвіює. На сторінці підвал лежить «під» нею: наприкінці сторінка від'їжджає вгору, як завіса,
 * і відкриває його. Шари: підвал `sticky bottom-0 z-0`, `main` поверх нього з білим тлом
 * (`relative z-10`), шапка — `z-20`. Не від'ємний z-index: інакше підвал опиняється під `body`
 * і не отримує ні кліків, ні руху миші.
 * Політику конфіденційності додамо, коли буде сторінка.
 */
export function Footer({
  navLabel = uk.footer.navLabel,
  nav = uk.header.nav,
  emailLabel = uk.footer.emailLabel,
  copied = uk.footer.copied,
  email = uk.footer.email,
  channelsLabel = uk.footer.channelsLabel,
  channels = uk.footer.channels,
  newTab = uk.footer.newTab,
  copyright = uk.footer.copyright,
  toTop = uk.footer.toTop,
  privacyLabel = uk.footer.privacy,
  privacyHref = "/privacy",
}: FooterProps) {
  return (
    <footer id="footer" className="sticky bottom-0 z-0 overflow-hidden bg-accent text-canvas">
      {/* Бічні поля як у першого екрана: 16px, від 1024px 30px старого макета. */}
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-section desk:px-7.5">
        <div className="flex flex-col gap-6 desk:flex-row desk:items-start desk:justify-between">
          {/* Поява (ScrollReveal): елементи виходять по черзі, коли сторінка від'їжджає й відкриває підвал. */}
          <div data-reveal="up">
            <CopyEmail email={email} label={emailLabel} copied={copied} />
          </div>
          <nav aria-label={navLabel} className="flex flex-col gap-4">
            <p data-reveal="up" className="text-caption text-line uppercase">{navLabel}</p>
            <ul className="flex flex-col gap-1">
              {nav.map((item) => (
                <li key={item.label} data-reveal="up">
                  {/* Лінія під пунктом — лише при наведенні, як у меню шапки. */}
                  <a
                    href={item.href}
                    {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex tap-target items-center text-body text-canvas underline decoration-transparent underline-offset-4 transition-colors hover:decoration-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas"
                  >
                    {item.label}
                    {item.href.startsWith("http") && <span className="sr-only"> {newTab}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col gap-4">
            <p data-reveal="up" className="text-caption text-line uppercase">{channelsLabel}</p>
            <ul className="flex gap-3">
              {channels.map((channel) => {
                const Icon = channel.icon ? channelIcons[channel.icon] : null;
                return (
                  <li key={channel.href} data-reveal="up">
                    {/* Лише іконка в кружку, як кружок зі стрілкою в кнопках: при наведенні заливається
                        білим. Назва каналу — для скрінрідера й підказкою при наведенні. Без іконки — назва текстом. */}
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${channel.label} ${channel.value}`}
                      className="group inline-flex rounded-control text-body text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas"
                    >
                      {Icon ? (
                        <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-control border border-line text-canvas transition duration-200 motion-safe:group-hover:scale-108 motion-safe:group-focus-visible:scale-108 motion-safe:group-active:scale-95 group-hover:border-canvas group-hover:bg-canvas group-hover:text-accent group-focus-visible:border-canvas group-focus-visible:bg-canvas group-focus-visible:text-accent group-active:border-line group-active:bg-line group-active:text-accent">
                          <Icon className="size-6" />
                        </span>
                      ) : (
                        <span className="underline decoration-line underline-offset-4">{channel.label}</span>
                      )}
                      <span className="sr-only">
                        {Icon ? `${channel.label} ${channel.value}` : ""} {newTab}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <div data-reveal="up" className="flex items-center gap-4">
            <div className="flex flex-col items-start gap-1">
              <p className="text-body text-line">{copyright}</p>
              <a
                href={privacyHref}
                className="inline-flex tap-target items-center text-body text-canvas underline decoration-transparent underline-offset-4 transition-colors hover:decoration-canvas active:text-line focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas"
              >
                {privacyLabel}
              </a>
            </div>
            {/* Стрілка «нагору»: кружок, як у каналів, стрілка дивиться вгору; веде в самий верх сторінки (#top). */}
            <a
              href="#top"
              title={toTop}
              className="group inline-flex rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas"
            >
              <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-control border border-line text-canvas transition duration-200 motion-safe:group-hover:scale-108 motion-safe:group-focus-visible:scale-108 motion-safe:group-active:scale-95 group-hover:border-canvas group-hover:bg-canvas group-hover:text-accent group-focus-visible:border-canvas group-focus-visible:bg-canvas group-focus-visible:text-accent group-active:border-line group-active:bg-line group-active:text-accent">
                <ArrowIcon className="size-6 -rotate-90 transition-transform motion-safe:group-hover:-translate-y-0.5" />
              </span>
              <span className="sr-only">{toTop}</span>
            </a>
          </div>
        </div>
        <DustWord word="sd." caption="SIDENKO · DESIGN" underPage className="aspect-cover desk:aspect-hero" />
      </div>
    </footer>
  );
}
