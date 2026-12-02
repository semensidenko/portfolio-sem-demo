"use client";

import { useEffect, useRef } from "react";

/** Радіус «вітру» навколо курсора, px. */
const WIND_RADIUS = 140;
/** Крок сітки точок, частка ширини: менше — щільніше, але важче. */
const GRID = 1 / 340;

/**
 * Велике «sd.» з пилу в підвалі (декоративне, `aria-hidden`). Пилинки стоять рівною сіткою по
 * формі знака — як растр; курсор розвіює їх, як вітер, і вони збираються назад. Знак стоїть
 * ліворуч, від лівого поля сторінки (як колонки над ним), шрифт — `font-display`. Праворуч на тій
 * самій базовій лінії — менший підпис `caption` («SIDENKO · DESIGN») шрифтом сайту, як у
 * логотипі шапки; теж із пилу. Колір — `canvas`.
 *
 * Щоб не гальмувати сторінку: підвал «прилип» до низу екрана (завіса), тож рахуємо лише тоді,
 * коли його справді відкрито (низ `main` вище за низ екрана); коли пил осів і миша не рухається,
 * анімація засинає до наступного руху. Стан точок — у typed-масивах, за кадр нічого не створюється.
 * З вимкненими анімаціями знак нерухомий.
 */
export function FooterDust({ word = "sd.", caption = "SIDENKO · DESIGN" }: { word?: string; caption?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const styles = getComputedStyle(canvas);
    const color = styles.getPropertyValue("--color-canvas").trim();
    const font = styles.fontFamily;
    // Шрифт підпису — звичайний шрифт сайту (`font-sans`), як у підписі логотипа.
    const sans = getComputedStyle(document.body).fontFamily;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const main = document.querySelector("main");

    let width = 0, height = 0, count = 0, dot = 1, frame = 0;
    let hx = new Float32Array(0), hy = hx, px = hx, py = hx, vx = hx, vy = hx;
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0 };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Знак малюємо на прихованому полотні й беремо точки сітки, що потрапили в літери.
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o || !width || !height) return;
      const size = height * 1.15;
      o.font = `600 ${size}px ${font}`;
      if ("letterSpacing" in o) o.letterSpacing = `${-0.06 * size}px`;
      const baseline = height * 0.92;
      o.fillText(word, 0, baseline);
      // Підпис, як у логотипі шапки: дрібніше, шрифтом тексту, на тій самій базовій лінії праворуч
      // від знака — заповнює порожнє місце. Не вміщається (вузький екран) — лише знак.
      if (caption) {
        const wordWidth = o.measureText(word).width;
        const gap = size * 0.06;
        if ("letterSpacing" in o) o.letterSpacing = "0px";
        let capSize = size * 0.13;
        o.font = `500 ${capSize}px ${sans}`;
        const room = width - wordWidth - gap;
        const capWidth = o.measureText(caption).width;
        if (capWidth > room) capSize *= room / capWidth;
        if (capSize >= size * 0.06) {
          o.font = `500 ${capSize}px ${sans}`;
          o.fillText(caption, wordWidth + gap, baseline);
        }
      }
      const data = o.getImageData(0, 0, width, height).data;
      const step = Math.max(3, Math.round(width * GRID));
      dot = Math.max(1, step * 0.45);
      const xs: number[] = [], ys: number[] = [];
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          if (data[(y * width + x) * 4 + 3] > 128) { xs.push(x); ys.push(y); }
        }
      }
      count = xs.length;
      hx = Float32Array.from(xs);
      hy = Float32Array.from(ys);
      // На старті пил розкиданий — коли підвал відкриється, він збереться в знак.
      px = Float32Array.from(xs, (x) => (reduce ? x : x + (Math.random() - 0.5) * 400));
      py = Float32Array.from(ys, (y) => (reduce ? y : y + Math.random() * 300));
      vx = new Float32Array(count);
      vy = new Float32Array(count);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < count; i++) ctx.rect(px[i], py[i], dot, dot);
      ctx.fill();
    };

    /** Підвал відкрито: сторінка (`main`) уже від'їхала вище за низ екрана. */
    const revealed = () => !main || main.getBoundingClientRect().bottom < window.innerHeight;

    const tick = () => {
      frame = 0;
      if (!revealed()) return;
      const r2 = WIND_RADIUS * WIND_RADIUS;
      let moving = 0;
      for (let i = 0; i < count; i++) {
        const dx = px[i] - pointer.x, dy = py[i] - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < r2) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / WIND_RADIUS) ** 2 * 0.35;
          vx[i] += (pointer.vx * 0.6 + (dx / d) * 6) * f;
          vy[i] += (pointer.vy * 0.6 + (dy / d) * 6) * f;
        }
        vx[i] = (vx[i] + (hx[i] - px[i]) * 0.012) * 0.88;
        vy[i] = (vy[i] + (hy[i] - py[i]) * 0.012) * 0.88;
        px[i] += vx[i];
        py[i] += vy[i];
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.02 || Math.abs(hx[i] - px[i]) + Math.abs(hy[i] - py[i]) > 0.3) moving++;
      }
      pointer.vx *= 0.7;
      pointer.vy *= 0.7;
      draw();
      // Пил осів і миша спокійна — засинаємо до наступного руху миші чи прокрутки.
      if (moving > 0 || Math.abs(pointer.vx) + Math.abs(pointer.vy) > 0.1) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame && !reduce) frame = requestAnimationFrame(tick);
    };

    build();
    draw();
    // Шрифт знака може довантажитися пізніше — тоді перебудовуємо точки його формою.
    document.fonts?.ready.then(() => { build(); draw(); wake(); });
    const ro = new ResizeObserver(() => { build(); draw(); wake(); });
    ro.observe(canvas);
    if (reduce) return () => ro.disconnect();

    const block = canvas.closest("footer") ?? canvas.parentElement;
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (pointer.x > -9000) { pointer.vx = x - pointer.x; pointer.vy = y - pointer.y; }
      pointer.x = x;
      pointer.y = y;
      wake();
    };
    const onLeave = () => { pointer.x = pointer.y = -9999; };
    block?.addEventListener("pointermove", onMove);
    block?.addEventListener("pointerleave", onLeave);
    // Прокрутка будить анімацію: коли завіса відкриває підвал, пил збирається в знак.
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      block?.removeEventListener("pointermove", onMove);
      block?.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", wake);
    };
  }, [word, caption]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block aspect-cover w-full font-display desk:aspect-hero"
      // Підвал з'являється з-під сторінки «завісою», тож увесь має вміщатися на екрані: знак — не вище половини екрана.
      style={{ maxHeight: "50svh" }}
    />
  );
}
