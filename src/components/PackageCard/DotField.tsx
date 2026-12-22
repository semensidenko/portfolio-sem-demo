"use client";

import { useEffect, useRef } from "react";

/** Кількість пилинок: менше — більші проміжки між ними, текст картки не «злипається» з пилом. */
const COUNT = 1400;
/** «Золотий кут»: місця пилинок стоять спіраллю, як насіння соняшника (візерунок картинки-референсу). */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Радіус «вітру» навколо курсора, px. */
const WIND_RADIUS = 110;
/** Наскільки сильно рух курсора штовхає пилинки. */
const WIND_FORCE = 0.02;
/** Тертя повітря: яка частка швидкості лишається за кадр (60 к/с). */
const FRICTION = 0.94;
/** Як сильно пилинку тягне назад на своє місце: здута стежка поволі затягується. */
const RETURN = 0.002;

interface Speck {
  /** Своє місце в спіралі: відстань від центру (0…1) і кут. */
  r: number;
  angle: number;
  /** Поточне положення й швидкість, px. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Власне «плавання» в повітрі: фаза й швидкість коливання. */
  phase: number;
  wobble: number;
  size: number;
}

/**
 * Анімоване тло для темної картки пакета (декоративне, `aria-hidden`): дрібний пил, що стоїть
 * спіраллю рівно по центру картки й сам повільно пливе. Курсор — як вітер: коли ведеш мишею
 * (або пальцем) по картці, пилинки поруч здуває в бік руху, вони летять за інерцією й поволі
 * повертаються на свої місця. Колір пилу — токен `canvas`. З вимкненими анімаціями пил нерухомий.
 */
export function DotField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const color = getComputedStyle(canvas).getPropertyValue("--color-canvas").trim();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const card = canvas.closest("a") ?? canvas.parentElement;

    let width = 0;
    let height = 0;
    let rotation = 0;

    const specks: Speck[] = Array.from({ length: COUNT }, (_, i) => {
      const r = Math.sqrt(i / COUNT);
      return {
        r,
        angle: i * GOLDEN,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.0004 + Math.random() * 0.0008,
        // Радіус пилинки 0,3–0,9px: дрібний пил, а не точки; у центрі майже такий самий, як по краях.
        size: 0.3 + Math.random() * 0.4 + 0.2 * r,
      };
    });

    /** Своє місце пилинки зараз: спіраль повільно обертається, пилинка трохи плаває. */
    const home = (s: Speck, time: number) => {
      const radius = Math.hypot(width, height) / 2;
      const a = s.angle + rotation;
      const t = time * s.wobble + s.phase;
      return {
        x: width / 2 + Math.cos(a) * s.r * radius + 3 * Math.sin(t),
        y: height / 2 + Math.sin(a) * s.r * radius + 3 * Math.cos(t),
      };
    };

    const resize = () => {
      // Не вище 2×: дрібний пил на 3× не видно краще, а малювати втричі важче.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const now = performance.now();
      for (const s of specks) {
        const h = home(s, now);
        s.x = h.x;
        s.y = h.y;
        s.vx = 0;
        s.vy = 0;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (const s of specks) {
        // Пил помітний і в центрі, до краю трохи яскравіший; на самому краю тане. Не яскравіше ~60%,
        // щоб текст картки читався; пилинка, яку здуло, на мить спалахує.
        const edge = s.r > 0.8 ? Math.max(0, 1 - (s.r - 0.8) / 0.2) : 1;
        const speed = Math.min(1, Math.hypot(s.vx, s.vy) / 6);
        const alpha = Math.min(0.85, (0.35 + 0.25 * s.r) * edge + 0.35 * speed);
        if (alpha <= 0.01 || s.x < -4 || s.y < -4 || s.x > width + 4 || s.y > height + 4) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    resize();
    draw();

    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);

    if (reduce) return () => observer.disconnect();

    // Курсор: де він і як швидко рухається (px за подію).
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (pointer.inside) {
        pointer.vx = x - pointer.x;
        pointer.vy = y - pointer.y;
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

    let frame = 0;
    let last = performance.now();
    let visible = true;

    const tick = (now: number) => {
      const k = Math.min(now - last, 50) / (1000 / 60); // 1 = один кадр при 60 к/с
      last = now;
      rotation += 0.00025 * k;
      const friction = Math.pow(FRICTION, k);
      const windy = pointer.inside && (pointer.vx !== 0 || pointer.vy !== 0);

      for (const s of specks) {
        // Вітер від курсора: що ближче, то сильніше; у бік руху миші й трохи від неї — віялом.
        if (windy) {
          const dx = s.x - pointer.x;
          const dy = s.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < WIND_RADIUS) {
            const f = (1 - d / WIND_RADIUS) ** 2 * WIND_FORCE * k;
            s.vx += (pointer.vx + (dx / (d || 1)) * 4) * f;
            s.vy += (pointer.vy + (dy / (d || 1)) * 4) * f;
          }
        }
        const h = home(s, now);
        s.vx = (s.vx + (h.x - s.x) * RETURN * k) * friction;
        s.vy = (s.vy + (h.y - s.y) * RETURN * k) * friction;
        s.x += s.vx * k;
        s.y += s.vy * k;
      }
      // Вітер стихає, коли миша зупиняється.
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    // Анімуємо лише поки картку видно на екрані.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    card?.addEventListener("pointermove", onMove);
    card?.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      card?.removeEventListener("pointermove", onMove);
      card?.removeEventListener("pointerleave", onLeave);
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
