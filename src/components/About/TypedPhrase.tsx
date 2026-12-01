"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Фраза, що друкується по літері з блимаючим курсором, коли з'являється на екрані, — як слово
 * «design.» на першому екрані. Повний текст для скрінрідерів — завжди (`sr-only`); надрукована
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
        if (!entry.isIntersecting) return;
        io.disconnect();
        setTyping(true);
        let i = 0;
        const step = () => {
          i += 1;
          setShown(i);
          if (i < text.length) {
            // Після пробілу — трохи довша пауза, решта літер з легким розкидом, як живий друк.
            timer = window.setTimeout(step, text[i - 1] === " " ? 70 : 32 + Math.random() * 40);
          } else {
            setTyping(false);
          }
        };
        step();
      },
      { threshold: 0.4 },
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
