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
    <p ref={ref} className={["relative", className].filter(Boolean).join(" ")}>
      <span className="sr-only">{text}</span>
      {/* Невидима повна фраза тримає висоту; надрукована частина лежить поверх неї. */}
      <span aria-hidden="true" className="invisible motion-reduce:visible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0 motion-reduce:hidden">
        {text.slice(0, shown)}
        {(typing || shown < text.length) && (
          <span className="ml-2 inline-block h-4/5 w-2 bg-ink align-baseline motion-safe:animate-caret" />
        )}
      </span>
    </p>
  );
}
