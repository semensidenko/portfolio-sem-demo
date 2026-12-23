"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { HeaderCtaButton } from "./HeaderCtaButton";

/**
 * Кнопка запиту в шапці (комп'ютер). Якщо задано `revealAfterId`, вона з'являється,
 * лише коли елемент з цим id (кнопка першого екрана) прокручено вище екрана.
 * Без `revealAfterId` або якщо такого елемента немає — видна завжди.
 */
export function HeaderCta({
  label,
  href,
  homeHref,
  revealAfterId,
  className,
  langSwitch,
}: {
  label: string;
  href: string;
  /** Адреса на самій головній (див. HeaderCtaButton). */
  homeHref?: string;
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

  /*
   * Перемикач і кнопка стоять в одному місці праворуч, яке завжди притиснуте до краю (`ml-auto`).
   * Усередині вони лише плавно змінюють ширину й прозорість, а меню зсувається слідом. Раніше
   * `ml-auto` перескакував з одного на інший: відступ «до краю» не анімується, тож перемикач
   * миттєво наїжджав на останній пункт меню й від нього лишалася смужка. На телефоні обгортка
   * «прозора» (`contents`): перемикач стоїть у рядку шапки, кнопка — у мобільному меню.
   */
  return (
    <div className="contents desk:ml-auto desk:flex desk:shrink-0 desk:items-center">
      {/*
        Ширина міняється 0,5 с, а прозорість — у вкладеному блоці: те, що ховається, зникає за 0,15 с,
        а те, що з'являється, проявляється з затримкою 0,2 с, коли вже майже розгорнулося. Інакше
        посередині видно обрізаний шматок перемикача чи кнопки.
      */}
      {langSwitch && (
        <div
          className={`contents transition-all duration-500 ease-soft motion-reduce:transition-none desk:block desk:shrink-0 desk:overflow-hidden ${
            visible === null
              ? "desk:invisible desk:w-0 hero-page:desk:visible hero-page:desk:w-auto"
              : visible
                ? "desk:invisible desk:w-0"
                : "desk:w-auto"
          }`}
        >
          <div
            className={`contents ease-soft motion-reduce:transition-none desk:block desk:transition-opacity ${
              visible === null
                ? "desk:opacity-0 hero-page:desk:opacity-100"
                : visible
                  ? "desk:opacity-0 desk:duration-150"
                  : "desk:opacity-100 desk:delay-200 desk:duration-300"
            }`}
          >
            {langSwitch}
          </div>
        </div>
      )}
      <div
        inert={visible === false}
        data-cta-on={visible || undefined}
        // Запас 8px зверху, знизу й праворуч (з від'ємним відступом, тож розкладка не змінюється):
        // кружок при наведенні збільшується й не обрізається краєм обгортки.
        className={`hidden -my-2 -mr-2 overflow-hidden py-2 pr-2 transition-all duration-500 ease-soft motion-reduce:transition-none desk:block ${
          visible === null ? "w-auto hero-page:w-0" : visible ? "w-auto" : "w-0"
        } ${className ?? ""}`}
      >
        <div
          className={`transition-opacity ease-soft motion-reduce:transition-none ${
            visible === null
              ? "opacity-100 hero-page:opacity-0"
              : visible
                ? "opacity-100 delay-200 duration-300"
                : "opacity-0 duration-150"
          }`}
        >
          <HeaderCtaButton label={label} href={href} homeHref={homeHref} />
        </div>
      </div>
    </div>
  );
}
