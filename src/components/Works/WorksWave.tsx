"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { WorkItem } from "@/content/cases";

/** Скільки разів повторюємо список у колонках: колонки довші, хвиля не обривається на краях. */
const ROUNDS = 3;
/** Відстань між рядками — частка висоти колонки. */
const ROW_GAP = 0.22;
/** Наскільки рядок, далекий від центру, відходить убік, px. */
const SWAY = 60;
/** Прокрутка на один рядок, частка висоти екрана: менше — хвиля швидша. */
const SCROLL_PER_ROW = 0.35;

/**
 * Анімація «хвиля назв» для блоку «Роботи» (декоративна, `aria-hidden`; список кейсів для
 * скрінрідерів і для вимкнених анімацій — у Works). Сцена прилипає до екрана; під час прокрутки
 * ліворуч назви кейсів пливуть угору, праворуч формати й сфери — назустріч, униз. Що далі рядок
 * від центру, то сильніше він відходить убік і блідне. У центрі — картинка того кейса, чия назва
 * зараз посередині. На телефоні картинка вгорі, під нею назви; формати сховані.
 */
export function WorksWave({ items }: { items: WorkItem[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const rows = Array.from({ length: items.length * ROUNDS }, (_, i) => items[i % items.length]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const left = [...root.querySelectorAll<HTMLElement>("[data-wave='left']")];
    const right = [...root.querySelectorAll<HTMLElement>("[data-wave='right']")];
    // Картинки й підписи під ними (підпис — лише на телефоні) перемикаються разом.
    const pictures = [...root.querySelectorAll<HTMLElement>("[data-wave='picture']")];
    const captions = [...root.querySelectorAll<HTMLElement>("[data-wave='caption']")];
    let frame = 0;

    // Кейси з анімацією: кадри вантажимо один раз, малюємо на полотні той, що відповідає прокрутці.
    const sequences = items.flatMap((item, index) => {
      const canvas = root.querySelector<HTMLCanvasElement>(`[data-wave='sequence'][data-index='${index}']`);
      if (!item.sequence || !canvas) return [];
      const { path, count } = item.sequence;
      const frames = Array.from({ length: count }, (_, i) => {
        const img = new window.Image();
        img.decoding = "async";
        img.src = `${path}${String(i).padStart(2, "0")}.webp`;
        img.onload = () => request();
        return img;
      });
      return [{ index, canvas, frames, last: -1 }];
    });

    /**
     * Малює кадр повністю, «як object-contain», по центру: широке відео не обрізається по боках,
     * а смуги згори й знизу — колір тла блоку (`accent`), тож на чорному їх не видно.
     */
    const draw = (seq: (typeof sequences)[number], n: number) => {
      // Якщо потрібний кадр ще вантажиться — найближчий попередній готовий.
      let i = n;
      while (i > 0 && !seq.frames[i].complete) i--;
      const img = seq.frames[i];
      if (!img.complete || !img.naturalWidth) return;
      const { canvas } = seq;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; seq.last = -1; }
      if (seq.last === i) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--color-accent").trim();
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      seq.last = i;
    };

    const place = (els: HTMLElement[], pos: number, dir: 1 | -1) => {
      els.forEach((el, i) => {
        const column = el.parentElement;
        if (!column) return;
        const d = i - pos;
        // Центр — середина своєї колонки; праві рядки рухаються назустріч лівим.
        const y = column.clientHeight / 2 + d * column.clientHeight * ROW_GAP * dir - el.offsetHeight / 2;
        // Хвиля: рядки відходять до картинки, а не за край екрана; на вузькій колонці — менше.
        const sway = Math.min(SWAY, column.clientWidth * 0.05);
        const x = Math.sin(Math.min(Math.abs(d), 2.5) * 0.9) * sway * dir;
        el.style.transform = `translate(${x}px, ${y}px)`;
        el.style.opacity = String(Math.max(0.08, 1 - Math.abs(d) * 0.45));
      });
    };

    const update = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const travel = box.height - window.innerHeight;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -box.top / travel)) : 0;
      const pos = progress * (rows.length - 1); // який рядок зараз у центрі
      place(left, pos, 1);
      place(right, pos, -1);
      const active = Math.round(pos) % items.length;
      pictures.forEach((p, i) => p.toggleAttribute("data-active", i === active));
      captions.forEach((c, i) => c.toggleAttribute("data-active", i === active));
      // Анімація кейса йде, поки його назва проходить центр: від «щойно став активним» до «зараз зміниться».
      sequences.forEach((seq) => {
        const n = items.length;
        const row = Math.round((pos - seq.index) / n) * n + seq.index; // найближчий рядок цього кейса
        const t = Math.min(1, Math.max(0, pos - (row - 0.5)));
        draw(seq, Math.round(t * (seq.frames.length - 1)));
      });
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [items, rows.length]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="relative motion-reduce:hidden"
      // Довжина прокрутки залежить від кількості рядків: на кожен — частка екрана, плюс сам екран.
      style={{ height: `${((rows.length - 1) * SCROLL_PER_ROW + 1) * 100}vh` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="mx-auto flex h-full max-w-page flex-col gap-6 px-4 pt-header desk:grid desk:grid-cols-3 desk:items-center desk:gap-8 desk:px-7.5 desk:pt-0">
          {/* На телефоні шапка разом з відступом над нею вища за `h-header` (~148px): ще одна висота шапки, щоб вона не закривала верх картинки. */}
          <div className="order-first h-header shrink-0 desk:hidden" />
          {/* Назви: на телефоні під картинкою, на комп'ютері ліворуч. Рядки сховані (`opacity-0`), доки скрипт не розставить їх. */}
          <div className="relative min-h-0 flex-1 overflow-y-clip desk:h-full">
            {rows.map((item, i) => (
              <p
                key={i}
                data-wave="left"
                className="absolute inset-x-0 top-0 text-center opacity-0 text-card whitespace-nowrap text-canvas uppercase will-change-transform desk:text-left"
              >
                {item.title}
              </p>
            ))}
          </div>

          {/* Картинка кейса, чия назва зараз у центрі. */}
          {/* Менша за колонку: 3/4 ширини на телефоні, 2/3 середньої колонки на комп'ютері — назви лишаються головними. */}
          <div className="relative order-first aspect-cover w-3/4 shrink-0 self-center overflow-hidden desk:order-none desk:w-2/3 desk:justify-self-center">
            {items.map((item, index) => (
              <div
                key={item.title}
                data-wave="picture"
                className="absolute inset-0 opacity-0 transition-opacity duration-500 data-active:opacity-100"
              >
                <Image src={item.image} alt="" fill sizes="(min-width: 1100px) 33vw, 100vw" className="object-cover" />
                {/* Кейс з анімацією: полотно поверх обкладинки; поки кадри вантажаться, видно обкладинку. */}
                {item.sequence && (
                  <canvas data-wave="sequence" data-index={index} className="absolute inset-0 size-full" />
                )}
              </div>
            ))}
          </div>

          {/* Телефон: опис поточного кейса під картинкою. Усі підписи в одній клітинці сітки — висота за найдовшим, нічого не стрибає. */}
          <div className="order-first grid shrink-0 desk:hidden">
            {items.map((item) => (
              <p
                key={item.title}
                data-wave="caption"
                className="col-start-1 row-start-1 text-center text-body text-canvas opacity-0 transition-opacity duration-500 data-active:opacity-100"
              >
                {item.description}
              </p>
            ))}
          </div>

          {/* Розповідь про кейс: формат і сфера дрібно, під ними опис. Лише на комп'ютері, праворуч.
              Колонки обрізані лише згори й знизу (`overflow-y-clip`): рядки хвилі можуть відходити вбік. */}
          <div className="relative hidden h-full overflow-y-clip desk:block">
            {rows.map((item, i) => (
              <div
                key={i}
                data-wave="right"
                className="absolute inset-x-0 top-0 flex flex-col gap-2 opacity-0 will-change-transform"
              >
                <p className="text-caption text-line uppercase">
                  {item.format} · {item.sphere}
                </p>
                <p className="text-lead text-canvas">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
