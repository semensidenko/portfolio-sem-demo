"use client";

import { useEffect, useRef } from "react";

/** Кількість пилинок: досить, щоб пил читався як суцільна маса, і не забагато для слабких комп'ютерів. */
const COUNT = 5000;
/** Розмір матерії: частка меншої сторони місця під неї (`data-matter-anchor`). */
const SIZE = 0.4;
/** Радіус «вітру» навколо курсора, px. */
const WIND_RADIUS = 200;
/** Наскільки сильно рух курсора розносить пилинки. */
const WIND_FORCE = 0.2;
/** Поштовх від самого курсора, навіть коли миша ледь рухається. */
const WIND_PUSH = 12;
/** Вихрова течія всередині матерії. */
const FLOW = 0.07;
/** Як сильно розлетілий пил тягне назад до матерії. */
const RETURN = 0.5;
/** Тертя: яка частка швидкості лишається за кадр (60 к/с) — усередині матерії й у польоті. */
const DRAG_INSIDE = 0.9;
const DRAG_FLYING = 0.95;
/** Скільки сліду лишається за кадр: менше — довші хвости, пил зливається в масу. */
const TRAIL_FADE = 0.24;
/** Рівнів прозорості: пилинки малюються пачками, по одній заливці на рівень, — так швидше. */
const LEVELS = 8;
/** Найбільша щільність пікселів полотна: різкіше вже не видно, а малювати важче. */
const MAX_DPR = 1.25;

/** Форма матерії: крапля, що дихає, — радіус залежить від кута й часу. */
const shape = (a: number, t: number) =>
  1 + 0.18 * Math.sin(2 * a + t * 0.45) + 0.11 * Math.sin(3 * a - t * 0.33 + 1) + 0.06 * Math.sin(5 * a + t * 0.7 + 2);

/**
 * Анімоване тло блоку «Контакти» (декоративне, `aria-hidden`): чорна «матерія» з пилу. Тисячі
 * пилинок течуть вихорами всередині краплі, що повільно дихає, і лишають короткий слід — тому
 * видно волокнисту масу. Курсор — як вітер: пил розлітається по всьому блоку, під заголовок і
 * форму, і стікається назад. Полотно — на весь батьківський блок (йому потрібні `relative`
 * та `isolate`), а матерія стоїть по центру елемента з атрибутом `data-matter-anchor` у ньому.
 * Колір — токен `ink`. Анімується, лише поки блок на екрані; з вимкненими анімаціями нерухома.
 *
 * Стан пилинок лежить у typed-масивах, а не в об'єктах: за кадр нічого не створюється, тож
 * збирач сміття не дає ривків.
 */
export function MatterField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const block = canvas?.parentElement;
    if (!canvas || !ctx || !block) return;

    const color = getComputedStyle(canvas).getPropertyValue("--color-ink").trim();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const vx = new Float32Array(COUNT);
    const vy = new Float32Array(COUNT);
    const life = new Float32Array(COUNT);
    const max = new Float32Array(COUNT);
    const size = new Float32Array(COUNT);
    // Пилинок менше, тож кожна трохи більша: маса виглядає такою ж щільною.
    for (let i = 0; i < COUNT; i++) size[i] = 0.8 + Math.random() * 1;
    // Пачки для малювання: індекси пилинок за рівнем прозорості.
    const buckets = Array.from({ length: LEVELS }, () => new Uint16Array(COUNT));
    const counts = new Uint16Array(LEVELS);

    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let radius = 0;
    let time = 0;

    /** Нова пилинка — у випадковому місці всередині краплі, ближче до серцевини. */
    const spawn = (i: number) => {
      const x0 = cx + Math.sin(time * 0.21) * radius * 0.1;
      const y0 = cy + Math.cos(time * 0.17) * radius * 0.1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.pow(Math.random(), 0.7) * radius * shape(a, time);
      px[i] = x0 + Math.cos(a) * r;
      py[i] = y0 + Math.sin(a) * r * 1.08;
      vx[i] = 0;
      vy[i] = 0;
      life[i] = 0;
      max[i] = 200 + Math.random() * 400;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const anchor = block.querySelector("[data-matter-anchor]");
      const box = block.getBoundingClientRect();
      const place = anchor?.getBoundingClientRect();
      if (place && place.width > 0) {
        cx = place.left - box.left + place.width / 2;
        cy = place.top - box.top + place.height / 2;
        radius = Math.min(place.width, place.height) * SIZE;
      } else {
        cx = width / 2;
        cy = height / 2;
        radius = Math.min(width, height) * SIZE;
      }
      for (let i = 0; i < COUNT; i++) {
        spawn(i);
        life[i] = Math.random() * max[i];
      }
    };

    // Курсор: де він на полотні й як швидко рухається (px за подію).
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };

    const step = (k: number) => {
      const x0 = cx + Math.sin(time * 0.21) * radius * 0.1;
      const y0 = cy + Math.cos(time * 0.17) * radius * 0.1;
      const dragIn = Math.pow(DRAG_INSIDE, k);
      const dragOut = Math.pow(DRAG_FLYING, k);
      const windR2 = WIND_RADIUS * WIND_RADIUS;
      const s = 0.012;
      const t6 = time * 0.6;
      const t4 = time * 0.4;
      const t3 = time * 0.3;
      counts.fill(0);

      for (let i = 0; i < COUNT; i++) {
        let x = px[i];
        let y = py[i];
        const dx = x - x0;
        const dy = (y - y0) / 1.08;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const edge = radius * shape(Math.atan2(dy, dx), time);
        // Наскільки пилинка вилетіла за краплю: далеко — летить сама й повертається поволі, без ривка.
        const out = Math.max(0, d - edge * 0.92) / radius;

        if (!reduce) {
          // Вихрова течія — як чорнило у воді.
          const fa = 2.2 * (Math.sin(x * s + t6) + Math.cos(y * s * 1.3 - t4) + Math.sin((x + y) * s * 0.7 + t3));
          const pull = Math.min(out, 1.2) * RETURN;
          let ax = Math.cos(fa) * FLOW - (dx / d) * pull;
          let ay = Math.sin(fa) * FLOW - (dy / d) * pull;
          if (pointer.inside) {
            const mx = x - pointer.x;
            const my = y - pointer.y;
            const m2 = mx * mx + my * my;
            if (m2 < windR2) {
              const md = Math.sqrt(m2) || 1;
              const f = (1 - md / WIND_RADIUS) ** 2 * WIND_FORCE;
              ax += (pointer.vx * 1.6 + (mx / md) * WIND_PUSH) * f;
              ay += (pointer.vy * 1.6 + (my / md) * WIND_PUSH) * f;
            }
          }
          const drag = out > 0.3 ? dragOut : dragIn;
          vx[i] = (vx[i] + ax * k) * drag;
          vy[i] = (vy[i] + ay * k) * drag;
          x += vx[i] * k;
          y += vy[i] * k;
          px[i] = x;
          py[i] = y;
          // Нова пилинка народжується лише замість тієї, що всередині: розлетілий пил не зникає.
          if (out < 0.3 && (life[i] += k) > max[i]) spawn(i);
        }

        if (x < -2 || y < -2 || x > width + 2 || y > height + 2) continue;
        const fade = out >= 0.3 || reduce ? 1 : Math.min(1, life[i] / 40, Math.max(0, max[i] - life[i]) / 40);
        const core = 1 - Math.min(1, d / edge);
        const alpha = (0.35 + 0.6 * core) * fade;
        const level = Math.min(LEVELS - 1, Math.floor(alpha * LEVELS));
        if (level > 0) buckets[level][counts[level]++] = i;
      }

      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = reduce ? 1 : TRAIL_FADE;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
      for (let level = 1; level < LEVELS; level++) {
        const n = counts[level];
        if (!n) continue;
        const list = buckets[level];
        ctx.globalAlpha = (level + 0.5) / LEVELS;
        ctx.beginPath();
        for (let j = 0; j < n; j++) {
          const i = list[j];
          const d = Math.sqrt((px[i] - x0) ** 2 + ((py[i] - y0) / 1.08) ** 2);
          const sz = size[i] * (1.8 - Math.min(1, d / radius));
          ctx.rect(px[i], py[i], sz, sz);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (pointer.inside) {
        // Рух за подію накопичується до кадру: швидкий змах не губиться між кадрами.
        pointer.vx += x - pointer.x;
        pointer.vy += y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    resize();
    step(1);

    const observer = new ResizeObserver(() => {
      resize();
      step(1);
    });
    observer.observe(canvas);

    if (reduce) return () => observer.disconnect();

    let frame = 0;
    let last = performance.now();
    let visible = true;

    const tick = (now: number) => {
      const k = Math.min(now - last, 50) / (1000 / 60); // 1 = один кадр при 60 к/с
      last = now;
      time += k / 60;
      step(k);
      // Вітер швидко стихає, коли миша зупиняється.
      pointer.vx *= 0.5;
      pointer.vy *= 0.5;
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    // Анімуємо лише поки блок видно на екрані (і поки полотно не сховане на вузькому екрані).
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    block.addEventListener("pointermove", onMove);
    block.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      block.removeEventListener("pointermove", onMove);
      block.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={["pointer-events-none absolute inset-0 -z-10 size-full", className].filter(Boolean).join(" ")}
    />
  );
}
