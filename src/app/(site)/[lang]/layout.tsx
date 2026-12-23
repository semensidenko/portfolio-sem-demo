import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { PreviewBar } from "@/components/PreviewBar/PreviewBar";
import { hasLocale, homePath, localePath, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/i18n/metadata";
import { fontVariables } from "@/app/fonts";
import "@/app/globals.css";

/** Жива адреса сайту: месенджерам потрібна повна адреса картинки для шерингу. */
const siteUrl = new URL(
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
);

/** Обидві мови збираються заздалегідь як статичні сторінки. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Заголовок і опис потрібною мовою та зв'язок мовних версій для пошуку (hreflang). */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta, hero } = getDictionary(lang);

  return { metadataBase: siteUrl, ...pageMetadata({ lang, path: "/", ...meta, siteName: hero.name }) };
}

/**
 * Край першого пункту меню для сітки секцій (`--nav-start`, утиліта `grid-cols-nav`): той самий
 * вимір, що робить Nav, але одразу після розбору шапки, ще до показу сторінки. Інакше секції
 * спершу стояли б за запасним значенням і стрибали б, коли спрацює скрипт меню. Якщо шрифт ще
 * вантажиться (з запасним шрифтом меню ширше), вміст сторінок із сіткою секцій ховається до
 * завантаження шрифту, щонайбільше на 0,3 с (`data-nav-wait`, див. globals.css), і край міряється знову.
 */
const navStartScript = `(function(){var r=document.documentElement,h=document.querySelector("header"),c=h&&h.firstElementChild,a=h&&h.querySelector("nav a");if(!c||!a||a.offsetParent===null)return;function m(){var p=parseFloat(getComputedStyle(c).paddingLeft)||0;r.style.setProperty("--nav-start",a.getBoundingClientRect().left-c.getBoundingClientRect().left-p+"px")}m();var f=document.fonts;if(!f||f.status==="loaded")return;r.setAttribute("data-nav-wait","");var d=false;function done(){if(d)return;d=true;m();r.removeAttribute("data-nav-wait")}f.ready.then(done);setTimeout(done,300)})()`;

/**
 * Поява блоків при прокрутці (ScrollReveal, стоїть у кожній сторінці) і вихід першого екрана (PageEnter): елементи з `data-reveal` і `data-enter` ховаються ще до показу сторінки,
 * інакше спершу мигнули б і зникли. Лише якщо анімації дозволено.
 * Повернення кнопками «Назад» і «Вперед» (`data-reveal-back`): відвідувач це вже бачив, тож нічого не ховаємо
 * й поява вдруге не йде. Запобіжник: якщо скрипти сторінки не запустилися за 3 с (`data-reveal-ready` не з'явився), усе показується як є й уже не ховається (`data-reveal-late`).
 */
const revealScript = `(function(){var r=document.documentElement;if(!matchMedia("(prefers-reduced-motion: no-preference)").matches)return;var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="back_forward"){r.setAttribute("data-reveal-back","");return}r.setAttribute("data-reveal-on","");setTimeout(function(){if(r.hasAttribute("data-reveal-ready"))return;r.setAttribute("data-reveal-late","");r.removeAttribute("data-reveal-on")},3000)})()`;

/**
 * Спільне для всіх сторінок: шапка, обгортка `<main>` і підвал (див. docs/layout.md).
 * Сторінки дають лише свої секції й шапку з підвалом не повторюють.
 */
export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const { isEnabled: isPreview } = await draftMode();

  return (
    // suppressHydrationWarning: --nav-start і data-reveal-on на <html> ставлять скрипти нижче ще до React.
    <html lang={lang} suppressHydrationWarning className={`${fontVariables} h-full antialiased motion-safe:scroll-smooth`}>
      <body className="min-h-full font-sans">
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
        <Header
          logo={t.header.logo}
          // З будь-якої сторінки — на головну, а на самій головній — лише прокрутка вгору.
          logoHref={`${homePath(lang)}#top`}
          items={t.header.nav}
          navLabels={t.header.navLabels}
          defaultLang={lang}
          // Перемикач мови веде на ту саму сторінку іншою мовою (/contact ↔ /en/contact).
          langSamePage
          langLabel={t.header.langLabel}
          ctaLabel={t.header.cta}
          // Кнопка запиту веде до форми на сторінці «Контакти», а на головній — до форми внизу, як кнопка першого екрана.
          ctaHref={`${localePath(lang, "/contact")}#contact-form`}
          ctaHomeHref="#contact"
          // Кнопка першого екрана головної; на сторінці без неї кнопка шапки видна одразу.
          ctaRevealAfterId="hero-cta"
        />
        <script dangerouslySetInnerHTML={{ __html: navStartScript }} />
        {/* Сторінка лежить поверх підвалу (білим тлом), а підвал — під нею: наприкінці вона від'їжджає, як завіса. */}
        {/* before — таке саме біле тло під шапкою: поки вона з'являється з прозорості, крізь неї не видно чорного підвалу. */}
        <main className="relative z-10 bg-canvas before:absolute before:inset-x-0 before:bottom-full before:h-header before:bg-canvas">
          {children}
        </main>
        <Footer
          emailLabel={t.footer.emailLabel}
          copied={t.footer.copied}
          email={t.footer.email}
          navLabel={t.footer.navLabel}
          nav={t.header.nav}
          channelsLabel={t.footer.channelsLabel}
          channels={t.footer.channels}
          newTab={t.footer.newTab}
          copyright={t.footer.copyright}
          toTop={t.footer.toTop}
        />
        {isPreview && <PreviewBar label={t.preview.label} exitLabel={t.preview.exit} />}
      </body>
    </html>
  );
}
