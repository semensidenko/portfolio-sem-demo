"use client";

import { useRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/** Найдовше, скільки триває весь вихід, с. Довший (наприклад, багатослівний заголовок) пришвидшується. */
const LIMIT = 1.5;
/** Щонайбільше стільки чекаємо на шрифт, мс: інакше заголовок перескочив би посеред руху. */
const FONT_WAIT = 300;

/** Коли від початку виходить кожен вид елементів і з яким кроком між сусідніми, с. */
const ORDER = {
  label: { at: 0, each: 0.08 },
  title: { at: 0.08, each: 0.06 },
  text: { at: 0.32, each: 0.08 },
  action: { at: 0.46, each: 0.08 },
  photo: { at: 0.4, each: 0.12 },
} as const;

/**
 * Перший екран сторінки (крім головної: у Hero своя поява), що виходить по черзі, щойно сторінка відкрилася: мітка, заголовок по словах,
 * текст, кнопки, фото згори вниз. Замінює `<section>` першого екрана й приймає ті самі атрибути.
 *
 * Елементи всередині позначаються `data-enter`: `label`, `title` (ставить `<RevealWords enter>`), `text`,
 * `action`, `photo`. Позначаємо обгортку, а не саму кнопку: у кнопок свої переходи при наведенні.
 *
 * Без блимання: до запуску елементи ховає CSS (globals.css, «Вихід першого екрана») за атрибутом
 * `data-reveal-on`, який вбудований скрипт layout ставить ще до показу сторінки. `data-entered` на секції:
 * `run` — іде вихід, `done` — звичайний вигляд; на нього зважає ScrollReveal.
 */
export function PageEnter({ children, ...section }: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      // Повернення на сторінку, яку Next тримав схованою: вихід уже був.
      if (!root || root.dataset.entered === "done") return;
      // Скрипти запізнилися, і вміст уже показано: не ховаємо його знову.
      // data-reveal-back: повернулися кнопкою «Назад» — вихід уже бачили.
      const html = document.documentElement;
      if (html.hasAttribute("data-reveal-late") || html.hasAttribute("data-reveal-back")) {
        root.dataset.entered = "done";
        return;
      }

      const mm = gsap.matchMedia();
      mm.add({ move: MOTION_OK, still: "(prefers-reduced-motion: reduce)" }, (context) => {
        // Людина перемкнула анімації, коли вихід уже минув: GSAP викликає нас знову, але ховати нічого не можна.
        if (root.dataset.entered === "done") return;
        // З вимкненими анімаціями та сама черга, але елементи лише проявляються, без зсуву й розкриття.
        const move = context.conditions?.move ?? false;
        const find = (kind: keyof typeof ORDER) =>
          gsap.utils.toArray<HTMLElement>(
            kind === "title" ? '[data-enter="title"] [data-word]' : `[data-enter="${kind}"]`,
            root,
          );
        const tl = gsap.timeline({
          paused: true,
          defaults: { duration: 0.65, ease: "soft" },
          onComplete: () => {
            root.dataset.entered = "done";
          },
        });

        const rise = (kind: keyof typeof ORDER, y: string) => {
          const targets = find(kind);
          if (!targets.length) return;
          tl.fromTo(
            targets,
            { y: move ? y : 0, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, stagger: ORDER[kind].each, clearProps: "transform,opacity,visibility" },
            ORDER[kind].at,
          );
        };
        rise("label", "1rem");
        rise("title", "0.5em");
        rise("text", "1.5rem");
        rise("action", "1.5rem");

        const photos = find("photo");
        if (photos.length) {
          tl.fromTo(
            photos,
            move ? { clipPath: "inset(0% 0% 100% 0%)" } : { autoAlpha: 0 },
            {
              ...(move ? { clipPath: "inset(0% 0% 0% 0%)" } : { autoAlpha: 1 }),
              duration: 0.9,
              ease: "glide",
              stagger: ORDER.photo.each,
              clearProps: "clipPath,opacity,visibility",
            },
            ORDER.photo.at,
          );
        }
        tl.timeScale(Math.max(1, tl.duration() / LIMIT));

        let alive = true;
        const play = () => {
          if (!alive || root.dataset.entered) return;
          // Початковий стан уже тримає GSAP, тож CSS може відпустити елементи.
          root.dataset.entered = "run";
          tl.play();
        };
        const timer = window.setTimeout(play, FONT_WAIT);
        if (document.fonts.status === "loaded") play();
        else document.fonts.ready.then(play);

        return () => {
          alive = false;
          window.clearTimeout(timer);
          if (root.dataset.entered === "run") delete root.dataset.entered;
        };
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-enter-root="" {...section}>
      {children}
    </section>
  );
}
