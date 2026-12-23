"use client";

import { useEffect } from "react";

/** Крок між елементами, що з'являються разом (картки, рядки списку), с. */
const STEP = 0.1;
/** Скільки елементів однієї хвилі отримують зростаючу затримку: далі — з тією ж, щоб не чекати довго. */
const MAX_STAGGER = 8;
/** Тривалість появи, с (найдовша з видів у globals.css). */
const DURATION = 0.8;
/** Крок між словами заголовка, с (той самий, що в globals.css). */
const WORD_STEP = 0.07;
/** Пауза перед блоками, які видно одразу під першим екраном: спершу виходить він (PageEnter), с. */
const ENTER_LEAD = 0.3;
/** Наскільки рамка фото зсувається за прокруткою: частка її висоти в кожен бік. */
const PARALLAX = 0.04;
/** Де на екрані (частка висоти від верху) починається поява: блок уже добре видно, а не лише його край. */
const LINE = 0.88;
/** Фото — трохи вище: щоб розкривалася помітна його частина. */
const PHOTO_LINE = 0.78;
/** Картка (`data-reveal-card`) — ще вище: разом із назвою вже видно й частину фото. */
const CARD_LINE = 0.75;
/** Пауза між картками, що опинилися на екрані разом: наступна починає, коли попередню вже видно, с. */
const CARD_STEP = 0.45;

const reduced = () => !matchMedia("(prefers-reduced-motion: no-preference)").matches;

/**
 * Поява блоків при прокрутці на всіх сторінках сайту. Стоїть у кінці кожної сторінки (`page.tsx`), а не
 * в layout: так ефект запускається вже після гідратації вмісту сторінки, і React не бачить чужих атрибутів.
 * Перехід на іншу сторінку монтує її заново; сторінка, з якої пішли (Next тримає її схованою), при поверненні
 * перевіряє свої елементи знову.
 *
 * Елементи позначаються атрибутом `data-reveal` (вигляд — у globals.css, «Поява при прокрутці»):
 * `up` — піднімається знизу, `words` — заголовок по словах (RevealWords), `line` — верхня лінія
 * малюється зліва направо, а вміст без власного `data-reveal` піднімається слідом, `photo` — фото
 * розкривається знизу (від краю екрана, якщо воно вище за екран); рамка з `data-parallax` трохи рухається за прокруткою (картинка не збільшується).
 *
 * Картки сітки (`data-reveal-card` на елементі, що сам має `data-reveal`) виходять одна за одною: картка
 * починає цілою (лінія, назва, фото), а наступна чекає на неї, навіть якщо обидві вже на екрані. Частини
 * картки, що ще нижче за екран, виходять, коли до них догортають.
 *
 * Підвал лежить під сторінкою («завіса»), тож його елементи виходять, коли `main` від'їхав і відкрив їх.
 *
 * Кожен елемент з'являється один раз: `data-revealed="run"` на час анімації, потім `"done"`.
 * Ті, що потрапили на екран разом, ідуть по черзі. Сховані елементи до запуску скрипта тримає
 * атрибут `data-reveal-on` на `<html>` (його ставить вбудований скрипт у layout.tsx ще до показу сторінки);
 * з вимкненими анімаціями елементи лише проявляються на місці, паралакса немає (вигляд — у globals.css).
 */
export function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-reveal-ready", "");
    // data-reveal-late: скрипти запізнилися, і layout уже показав вміст — не ховаємо його знову.
    if (root.hasAttribute("data-reveal-late")) {
      root.removeAttribute("data-reveal-on");
      return;
    }
    if (root.hasAttribute("data-reveal-back")) {
      // Повернулися кнопкою «Назад» чи «Вперед»: на цій сторінці все вже з'явилося. Далі сайт працює як завжди.
      document.querySelectorAll("[data-reveal]").forEach((el) => el.setAttribute("data-revealed", "done"));
      root.removeAttribute("data-reveal-back");
    }
    if (!root.hasAttribute("data-reveal-on")) {
      // Без вбудованого скрипта layout (Storybook): спершу сховати, перерахувати стилі, тоді показувати —
      // інакше браузер не побачить схованого стану й поява пройде без анімації.
      root.setAttribute("data-reveal-on", "");
      void root.offsetHeight;
    }

    const timers = new Set<number>();

    const show = (el: HTMLElement, delay: number) => {
      el.style.setProperty("--reveal-delay", `${delay}s`);
      if (el.dataset.reveal === "photo" && el.dataset.revealFrom !== "top") {
        // Розкриваємо від нижнього краю видимої частини: у високого фото решта ще за екраном,
        // і поява «від самого низу» пройшла б непомітно.
        const box = el.getBoundingClientRect();
        const seen = Math.max(0, Math.min(box.height, window.innerHeight - box.top));
        el.style.setProperty("--reveal-top", `${seen}px`);
        el.style.setProperty("--reveal-bottom", `${box.height - seen}px`);
        void getComputedStyle(el).clipPath; // Зафіксувати початок, інакше переходу не буде.
      }
      el.setAttribute("data-revealed", "run");
      const words = el.dataset.reveal === "words" ? el.querySelectorAll("[data-word]").length : 0;
      const end = delay + DURATION + words * WORD_STEP + 0.2;
      const id = window.setTimeout(() => {
        timers.delete(id);
        el.setAttribute("data-revealed", "done");
      }, end * 1000);
      timers.add(id);
    };

    /** Ще не показані елементи, у порядку розмітки (зліва направо й згори вниз). */
    let pending: HTMLElement[] = [];
    const collect = () => {
      pending = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")];
    };

    // Перевірка за прокруткою, а не IntersectionObserver: при швидкому гортанні той пропускає
    // елементи, що проскочили екран за один кадр, і вони лишалися б схованими.
    let lead = document.querySelector("[data-enter-root]:not([data-entered='done'])") ? ENTER_LEAD : 0;
    const main = document.querySelector("main");
    const footer = document.getElementById("footer");
    /** Коли починає кожна картка, чия черга вже настала (мс, як performance.now()). */
    const cardStart = new Map<Element, number>();
    let nextCard = 0;
    const check = (vh: number) => {
      let wave = 0;
      const now = performance.now();
      /** Картки, що відкрилися саме зараз, і скільки їхніх елементів уже вийшло. */
      const opened = new Map<Element, number>();
      const curtain = main ? main.getBoundingClientRect().bottom : -Infinity;
      // Кінець сторінки: далі гортати нікуди, тож показуємо все, що на екрані.
      const atEnd = window.scrollY + vh >= root.scrollHeight - 2;
      pending = pending.filter((el) => {
        if (!el.isConnected) return false;
        // Схований елемент (display: none, зокрема сторінка, з якої пішли) — чекає, поки з'явиться.
        if (el.getClientRects().length === 0) return true;
        const box = el.getBoundingClientRect();
        if (box.bottom < 0) {
          // Проскочив екран угору, поки його не бачили: просто показується, без анімації.
          el.setAttribute("data-revealed", "done");
          return false;
        }
        const card = el.closest("[data-reveal-card]");
        if (card && !cardStart.has(card)) {
          // Сама картка йде в розмітці першою, тож відкриває чергу для свого вмісту (або її вже відкрив фокус).
          const ready = el === card ? box.top < vh * (atEnd ? 1 : CARD_LINE) : card.hasAttribute("data-revealed");
          if (!ready) return true;
          const start = Math.max(now + lead * 1000, nextCard);
          cardStart.set(card, start);
          nextCard = start + CARD_STEP * 1000;
          opened.set(card, 0);
        }
        const inCard = card ? opened.get(card) : undefined;
        // Фото картки, що саме відкрилася, виходить разом із нею.
        const line = atEnd ? 1 : el.dataset.reveal === "photo" && inCard === undefined ? PHOTO_LINE : LINE;
        if (footer?.contains(el) ? atEnd || curtain <= box.top : box.top < vh * line) {
          if (card) {
            // Фото йде одразу за лінією картки, хоч у розмітці воно останнє: інакше його місце довго порожнє.
            const order = inCard === undefined ? wave++ : el.dataset.reveal === "photo" ? 1 : inCard;
            if (inCard !== undefined) opened.set(card, inCard + 1);
            show(el, Math.max(0, (cardStart.get(card) ?? now) - now) / 1000 + Math.min(order, MAX_STAGGER) * STEP);
          } else {
            show(el, lead + Math.min(wave++, MAX_STAGGER) * STEP);
          }
          return false;
        }
        return true;
      });
      lead = 0;
    };

    // Вміст, що з'являється пізніше (стани форми, клієнтські блоки), теж отримує появу.
    const mo = new MutationObserver((records) => {
      if (records.some((r) => r.addedNodes.length > 0)) {
        collect();
        onScroll();
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Паралакс фото: зсув залежить від того, де рамка відносно середини екрана.
    let frame = 0;
    const parallax = () => {
      frame = 0;
      const vh = window.innerHeight;
      check(vh);
      if (reduced()) return;
      document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        // Положення рамки без її власного зсуву: інакше зсув підганяв би сам себе.
        const box = el.getBoundingClientRect();
        const top = box.top - (parseFloat(el.style.getPropertyValue("--parallax")) || 0);
        if (box.height === 0 || top + box.height < -vh * 0.2 || top > vh * 1.2) return;
        const progress = (top + box.height / 2 - vh / 2) / (vh / 2 + box.height / 2);
        const shift = Math.max(-1, Math.min(1, progress)) * box.height * PARALLAX;
        el.style.setProperty("--parallax", `${shift.toFixed(1)}px`);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(parallax);
    };
    // Фокус з клавіатури на ще схованому елементі: показуємо його одразу.
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-reveal]:not([data-revealed])");
      if (!el) return;
      el.setAttribute("data-revealed", "done");
      collect();
    };
    // «Назад» і «Вперед», коли браузер дістав сторінку з пам'яті як була: скрипти не запускаються заново,
    // тож усе, до чого не догорнули, показуємо одразу.
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.querySelectorAll("[data-reveal]").forEach((el) => el.setAttribute("data-revealed", "done"));
      collect();
    };
    collect();
    parallax();
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("focusin", onFocus);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      mo.disconnect();
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("focusin", onFocus);
      // Обірвана анімація все одно доходить до кінця: елемент лишається видимим.
      timers.forEach((id) => window.clearTimeout(id));
      document.querySelectorAll('[data-revealed="run"]').forEach((el) => el.setAttribute("data-revealed", "done"));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
