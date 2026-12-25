"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Фраза, що друкується по літері з блимаючим курсором, коли доходить приблизно до середини екрана, —
 * як слово «design.» на першому екрані. Друкується один раз: далі, і після повернення на сторінку, фраза просто стоїть. Повний текст для скрінрідерів — завжди (`sr-only`); надрукована
 * частина й курсор — декоративні. Місце під фразу зарезервоване (невидима копія), тож нічого не
 * стрибає. З вимкненими анімаціями фраза видна одразу, без курсора.
 */
export function TypedPhrase({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  /** Текст, який уже почали друкувати: вдруге він не друкується. */
  const started = useRef<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // З вимкненими анімаціями фразу показує CSS (`motion-reduce:visible` нижче), друку немає.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (started.current === text) return;
    // Повернулися кнопкою «Назад» (ScrollReveal): фразу вже бачили, показуємо цілою.
    if (document.documentElement.hasAttribute("data-reveal-back")) {
      started.current = text;
      const id = requestAnimationFrame(() => setShown(text.length));
      return () => cancelAnimationFrame(id);
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        started.current = text;
        setTyping(true);
        let i = 0;
        const step = () => {
          i += 1;
          setShown(i);
          if (i < text.length) {
            // Після пробілу — трохи довша пауза, решта літер з легким розкидом, як живий друк.
            timer = window.setTimeout(step, text[i - 1] === " " ? 55 : 22 + Math.random() * 28);
          } else {
            setTyping(false);
          }
        };
        // Невелика пауза, щоб око встигло знайти курсор, — і друк.
        timer = window.setTimeout(step, 250);
      },
      // Друк починається, коли фраза доходить приблизно до середини екрана, а не щойно з'явилась знизу.
      { rootMargin: "0px 0px -45% 0px" },
    );
    io.observe(el);
    // Повернулися на сторінку, яку браузер тримав у пам'яті: фраза одразу ціла.
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      io.disconnect();
      window.clearTimeout(timer);
      started.current = text;
      setTyping(false);
      setShown(text.length);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      io.disconnect();
      window.clearTimeout(timer);
      // Пішли зі сторінки посеред друку — фраза лишається надрукованою.
      if (started.current === text) {
        setTyping(false);
        setShown(text.length);
      }
    };
  }, [text]);

  return (
    // text-wrap: звичайні переноси, щоб рядки не перебудовувалися під час друку.
    <p ref={ref} className={["text-wrap", className].filter(Boolean).join(" ")}>
      <span className="sr-only">{text}</span>
      {/* Надрукована частина й ненадрукована (невидима) стоять в одному потоці, як готова фраза:
          рядки переносяться точно так само, тож текст нікуди не наїжджає й блок не стрибає.
          Курсор — нульової ширини (сам прямокутник зсунутий абсолютно), тож теж не зсуває слова. */}
      <span aria-hidden="true">
        <span className="motion-reduce:hidden">{text.slice(0, shown)}</span>
        {(typing || shown < text.length) && (
          <span className="relative inline-block w-0 align-baseline motion-reduce:hidden">
            {/* Висота — від розміру шрифту фрази (0,75 висоти літер), тому в em, а не токеном. */}
            <span className="absolute bottom-0 left-2 w-2 bg-ink motion-safe:animate-caret" style={{ height: "0.75em" }} />
          </span>
        )}
        <span className="invisible motion-reduce:hidden">{text.slice(shown)}</span>
        <span className="hidden motion-reduce:inline">{text}</span>
      </span>
    </p>
  );
}
