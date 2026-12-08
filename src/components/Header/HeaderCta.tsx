"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "../Button/Button";

/**
 * Кнопка запиту в шапці (комп'ютер). Якщо задано `revealAfterId`, вона з'являється,
 * лише коли елемент з цим id (кнопка першого екрана) прокручено вище екрана.
 * Без `revealAfterId` або якщо такого елемента немає — видна завжди.
 */
export function HeaderCta({
  label,
  href,
  revealAfterId,
  className,
  langSwitch,
}: {
  label: string;
  href: string;
  revealAfterId?: string;
  /** Місце в сітці шапки. */
  className?: string;
  /**
   * Перемикач мови. На комп'ютері він потрібен лише вгорі сторінки: коли з'являється
   * кнопка запиту, перемикач плавно ховається. На телефоні видно завжди.
   */
  langSwitch?: ReactNode;
}) {
  /*
   * null — ще не знаємо (до скриптів): стан задає CSS. Кнопка видна, а на сторінці з кнопкою
   * першого екрана (варіант hero-page:, головна) схована. Так сторінка вже з першого показу
   * має остаточну шапку, без анімації появи, і меню не зсувається після завантаження.
   */
  const [visible, setVisible] = useState<boolean | null>(revealAfterId ? null : true);

  useEffect(() => {
    if (!revealAfterId) return;
    const target = document.getElementById(revealAfterId);
    if (!target) {
      // Кнопки першого екрана на сторінці немає — показуємо кнопку шапки.
      // Вигляд уже правильний (CSS), тож зміна стану нічого не анімує.
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [revealAfterId]);

  return (
    <>
      {langSwitch && (
        <div
          className={`contents transition-all duration-500 ease-soft motion-reduce:transition-none desk:block desk:shrink-0 desk:overflow-hidden ${
            visible === null
              ? "desk:invisible desk:-ml-8 desk:w-0 desk:opacity-0 hero-page:desk:visible hero-page:desk:ml-auto hero-page:desk:w-auto hero-page:desk:opacity-100"
              : visible
                ? "desk:invisible desk:-ml-8 desk:w-0 desk:opacity-0"
                : "desk:ml-auto desk:w-auto desk:opacity-100"
          }`}
        >
          {langSwitch}
        </div>
      )}
      <div
        inert={visible === false}
        data-cta-on={visible || undefined}
        // Запас 8px зверху, знизу й праворуч (з від'ємним відступом, тож розкладка не змінюється):
      // кружок при наведенні збільшується й не обрізається краєм обгортки.
      className={`hidden -my-2 -mr-2 overflow-hidden py-2 pr-2 transition-all duration-500 ease-soft motion-reduce:transition-none desk:block ${
          visible === null
            ? "ml-auto w-auto opacity-100 hero-page:-ml-8 hero-page:w-0 hero-page:opacity-0"
            : visible
              ? "ml-auto w-auto opacity-100"
              : "-ml-8 w-0 opacity-0"
        } ${className ?? ""}`}
      >
        <Button href={href}>{label}</Button>
      </div>
    </>
  );
}
