import { uk } from "@/i18n/dictionaries/uk";
import { CopyEmail } from "./CopyEmail";
import { FooterDust } from "./FooterDust";

export interface FooterProps {
  /** Підпис над поштою (підказує, що клік копіює). */
  emailLabel?: string;
  /** Що показати після копіювання. */
  copied?: string;
  /** Адреса пошти. */
  email?: string;
  /** Рядок авторського права. */
  copyright?: string;
}

/**
 * Підвал сайту (`#footer`): чорний, пошта, що копіюється кліком, рядок авторського права і велике
 * «sd.» з пилу ліворуч по сітці (FooterDust), яке курсор розвіює. На сторінці підвал лежить «під»
 * нею (`sticky bottom-0 -z-10`, а `main` — поверх нього з білим тлом, `relative z-0`): наприкінці сторінка від'їжджає
 * вгору, як завіса, і відкриває його. Канали (Telegram, Behance) і політику додамо, коли будуть
 * посилання.
 */
export function Footer({
  emailLabel = uk.footer.emailLabel,
  copied = uk.footer.copied,
  email = uk.footer.email,
  copyright = uk.footer.copyright,
}: FooterProps) {
  return (
    <footer id="footer" className="sticky bottom-0 -z-10 overflow-hidden bg-accent text-canvas">
      {/* Бічні поля як у першого екрана: 16px, від 1100px 30px старого макета. */}
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-section desk:px-7.5">
        <div className="flex flex-col gap-6 desk:flex-row desk:items-end desk:justify-between">
          <CopyEmail email={email} label={emailLabel} copied={copied} />
          <p className="text-body text-line">{copyright}</p>
        </div>
        <FooterDust />
      </div>
    </footer>
  );
}
