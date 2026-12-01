"use client";

import { useEffect, useRef } from "react";
import { scrollToStep } from "./scrollToStep";

/** Пилинок у згустку. */
const COUNT = 420;
/** Радіус згустку, px. */
const RADIUS = 18;
/** Ширина полотна навколо лінії, px: згусток і слід уміщаються з запасом. */
const BAND = 80;

interface Speck {
  r: number;
  a: number;
  size: number;
  x: number;
  y: number;
  lag: number;
}

interface Trail {
  x: number;
  y: number;
  size: number;
  life: number;
}

/**
 * Кроки «Процесу» з «матерією» на лінії (клієнтська частина Process). Ліворуч від кроків —
 * вертикальна лінія; згусток білого пилу тече нею вниз за прокруткою (центр екрана), м'яко
 * доганяючи її, як рідина: на швидкості витягується, позаду лишає слід, що поволі гасне.
 * Пройдена частина лінії біліє, крок біля згустку яскравий (`data-on`), пройдені — `data-done`.
 * З вимкненими анімаціями згустку немає, усі кроки однаково яскраві.
 */
export function ProcessMatter({ steps }: { steps: string[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current, fill = fillRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !fill || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const color = getComputedStyle(canvas).getPropertyValue("--color-canvas").trim();
    const items = [...root.querySelectorAll<HTMLElement>("li")];
    const half = BAND / 2;
    let height = 0, y = 0, vy = 0, target = 0, frame = 0, visible = false;

    const specks: Speck[] = Array.from({ length: COUNT }, () => ({
      r: Math.pow(Math.random(), 0.6) * RADIUS,
      a: Math.random() * Math.PI * 2,
      size: 0.5 + Math.random() * 1.5,
      x: half,
      y: half,
      lag: 0.05 + Math.random() * 0.2,
    }));
    const trail: Trail[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      height = root.offsetHeight + BAND;
      canvas.style.height = `${height}px`;
      canvas.width = BAND * dpr;
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const track = root.closest<HTMLElement>("[data-process-track]");
    const section = root.closest("section");

    /**
     * Точка прокрутки в координатах списку кроків. Блок закріплений (доріжка вища за блок) —
     * прогрес прокрутки доріжки веде згусток від центру першого кроку до центру останнього.
     * Не закріплений (вузький екран) — центр екрана.
     */
    const measure = () => {
      const box = root.getBoundingClientRect();
      const run = track && section ? track.offsetHeight - section.offsetHeight : 0;
      if (track && section && run > 1) {
        const pinTop = parseFloat(getComputedStyle(section).top) || 0;
        const p = Math.min(1, Math.max(0, (pinTop - track.getBoundingClientRect().top) / run));
        const centres = items.map((li) => li.offsetTop + li.offsetHeight / 2);
        const at = p * (centres.length - 1);
        const i = Math.min(centres.length - 2, Math.floor(at));
        target = centres[i] + (centres[i + 1] - centres[i]) * (at - i);
        // Прогрес кроків (0…4) — для декоративних шарів блоку, що йдуть за кроками.
        track.dataset.stage = at.toFixed(3);
        return;
      }
      target = Math.min(root.offsetHeight, Math.max(0, window.innerHeight / 2 - box.top));
    };

    /** Підсвітка кроків і залита лінія — за самим згустком, а не за прокруткою. */
    const mark = () => {
      fill.style.height = `${y}px`;
      const top = root.getBoundingClientRect().top;
      for (const li of items) {
        const box = li.getBoundingClientRect();
        const centre = box.top + box.height / 2 - top;
        li.toggleAttribute("data-on", Math.abs(centre - y) < box.height / 2);
        li.toggleAttribute("data-done", centre < y - box.height / 2);
      }
    };

    const tick = () => {
      // Згусток доганяє точку прокрутки пружно — як рідина, а не стрибком.
      vy = (vy + (target - y) * 0.08) * 0.72;
      y += vy;
      mark();
      const cy = y + half;
      ctx.clearRect(0, 0, BAND, height);
      ctx.fillStyle = color;

      // Слід: на швидкості від згустку відриваються пилинки й поволі гаснуть на лінії.
      const speed = Math.abs(vy);
      if (speed > 0.3) {
        for (let k = 0; k < Math.min(6, speed); k++) {
          trail.push({ x: half + (Math.random() - 0.5) * 10, y: cy - Math.sign(vy) * (10 + Math.random() * 14), size: 0.6 + Math.random(), life: 1 });
        }
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= 0.012;
        p.x += (half - p.x) * 0.02;
        if (p.life <= 0) { trail.splice(i, 1); continue; }
        ctx.globalAlpha = p.life * 0.7;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      // Згусток: пилинки на своїх орбітах, кожна з власним запізненням; на швидкості — крапля.
      const stretch = 1 + Math.min(1.5, speed * 0.08);
      for (const s of specks) {
        s.a += 0.02 + s.lag * 0.05;
        const hx = half + Math.cos(s.a) * s.r, hy = cy + Math.sin(s.a) * s.r * stretch;
        s.x += (hx - s.x) * s.lag * 2;
        s.y += (hy - s.y) * s.lag;
        ctx.globalAlpha = Math.min(1, 0.5 + (1 - s.r / RADIUS) * 0.6);
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
      ctx.globalAlpha = 1;
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    resize();
    measure();
    y = target;
    for (const s of specks) s.y = y + half;
    mark();

    // Анімуємо, лише поки блок на екрані.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(root);
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative pl-8 desk:h-full">
      {/* Лінія, її пройдена частина й полотно зі згустком — декоративні. */}
      <span aria-hidden="true" className="absolute inset-y-0 left-2 w-px bg-ink-muted" />
      <span ref={fillRef} aria-hidden="true" className="absolute top-0 left-2 h-0 w-px bg-canvas motion-reduce:hidden" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute motion-reduce:hidden"
        // Полотно — смуга шириною BAND з центром на лінії (left-2 = 8px) і запасом згори.
        style={{ left: 8 - BAND / 2, top: -BAND / 2, width: BAND }}
      />
      {/* Від desk кроки ділять висоту блоку (екран під шапкою) порівну — блок уміщається в екран. */}
      <ol className="desk:flex desk:h-full desk:flex-col">
        {steps.map((step, i) => (
          <li
            key={step}
            className="group relative grid grid-cols-6 gap-4 py-6 opacity-25 transition-opacity duration-500 motion-reduce:opacity-100 motion-reduce:transition-none data-done:opacity-60 data-on:opacity-100 desk:flex-1 desk:content-center desk:py-2"
          >
            {/* Точка кроку на лінії (-left-6: від тексту назад до лінії, 32 − 8px): згусток «запалює»
                її — поточна більша й біла, пройдені білі, наступні тьмяні. */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 -left-6 size-2 -translate-1/2 rounded-control bg-ink-muted transition duration-500 group-data-done:bg-canvas group-data-on:scale-150 group-data-on:bg-canvas motion-reduce:transition-none"
            />
            {/* Від desk номер показує великий «барабан» цифр ліворуч (ProcessStages), тож тут він не
                дублюється; з вимкненими анімаціями барабана немає — номер лишається. */}
            <span className="col-span-1 text-label text-line desk:motion-safe:hidden">
              {String(i + 1).padStart(2, "0")}
            </span>
            {/* Крок можна обрати самому: кнопка веде до нього (у закріпленому блоці — до його частки доріжки). */}
            <button
              type="button"
              onClick={(e) => scrollToStep(e.currentTarget, i)}
              className="col-span-5 cursor-pointer text-left text-heading text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canvas desk:col-span-6"
            >
              {step}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
