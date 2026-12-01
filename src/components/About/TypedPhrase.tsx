"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Фраза, що друкується по літері з блимаючим курсором, коли доходить приблизно до середини екрана, —
 * як слово «design.» на першому екрані. Пішла з екрана — стирається, тож при поверненні друкується знову. Повний текст для скрінрідерів — завжди (`sr-only`); надрукована
 * частина й курсор — декоративні. Місце під фразу зарезервоване (невидима копія), тож нічого не
 * стрибає. З вимкненими анімаціями фраза видна одразу, без курсора.
 */
export function TypedPhrase({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // З вимкненими анімаціями фразу показує CSS (`motion-reduce:visible` нижче), друку немає.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry.isIntersecting) {
          // Фраза пішла з екрана — стираємо: повернешся до блоку, і вона надрукується знову.
          setTyping(false);
          setShown(0);
          return;
        }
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
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [text]);

  return (
    <p ref={ref} className={className}>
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
