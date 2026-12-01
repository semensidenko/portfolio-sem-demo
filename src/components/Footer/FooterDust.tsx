"use client";

import { useEffect, useRef } from "react";

/** Радіус «вітру» навколо курсора, px. */
const WIND_RADIUS = 140;
/** Розмір пилинки, px. */
const SPECK = 1.1;

interface Speck {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * Велике «sd.» з пилу в підвалі (декоративне, `aria-hidden`). Пилинки стоять рівною сіткою по
 * формі знака — як растр; курсор розвіює їх, як вітер, і вони збираються назад. Знак стоїть
 * ліворуч, від лівого поля сторінки (як колонки над ним), шрифт — `font-display`. Колір — `canvas`.
 * Анімується, лише поки підвал на екрані; з вимкненими анімаціями знак нерухомий.
 */
export function FooterDust({ word = "sd." }: { word?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const styles = getComputedStyle(canvas);
    const color = styles.getPropertyValue("--color-canvas").trim();
    const font = styles.fontFamily;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0, height = 0, frame = 0, visible = false;
    let specks: Speck[] = [];
    const pointer = { x: -999, y: -999, vx: 0, vy: 0 };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Знак малюємо на прихованому полотні й беремо точки, що потрапили в літери.
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;
      const size = height * 1.15;
      o.font = `600 ${size}px ${font}`;
      if ("letterSpacing" in o) o.letterSpacing = `${-0.06 * size}px`;
      o.fillText(word, 0, height * 0.92);
      const data = o.getImageData(0, 0, width, height).data;
      const step = Math.max(2, Math.round(width / 620));
      specks = [];
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          if (data[(y * width + x) * 4 + 3] > 128) {
            specks.push({ hx: x, hy: y, x: reduce ? x : x + (Math.random() - 0.5) * 400, y: reduce ? y : y + Math.random() * 300, vx: 0, vy: 0 });
          }
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const s of specks) ctx.rect(s.x, s.y, SPECK, SPECK);
      ctx.fill();
    };

    const tick = () => {
      for (const s of specks) {
        const dx = s.x - pointer.x, dy = s.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < WIND_RADIUS * WIND_RADIUS) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / WIND_RADIUS) ** 2 * 0.35;
          s.vx += (pointer.vx * 0.6 + (dx / d) * 6) * f;
          s.vy += (pointer.vy * 0.6 + (dy / d) * 6) * f;
        }
        s.vx = (s.vx + (s.hx - s.x) * 0.012) * 0.88;
        s.vy = (s.vy + (s.hy - s.y) * 0.012) * 0.88;
        s.x += s.vx;
        s.y += s.vy;
      }
      pointer.vx *= 0.7;
      pointer.vy *= 0.7;
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    build();
    draw();
    // Шрифт знака може довантажитися пізніше — тоді перебудовуємо точки його формою.
    document.fonts?.ready.then(() => { build(); draw(); });
    const ro = new ResizeObserver(() => { build(); draw(); });
    ro.observe(canvas);
    if (reduce) return () => ro.disconnect();

    const block = canvas.closest("footer") ?? canvas.parentElement;
    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      pointer.vx = x - pointer.x;
      pointer.vy = y - pointer.y;
      pointer.x = x;
      pointer.y = y;
    };
    const onLeave = () => { pointer.x = pointer.y = -999; };
    block?.addEventListener("pointermove", onMove);
    block?.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      block?.removeEventListener("pointermove", onMove);
      block?.removeEventListener("pointerleave", onLeave);
    };
  }, [word]);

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
